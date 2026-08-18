import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  analyzeResume,
  matchJobDescription,
  rewriteBullets,
  rewriteText,
} from "./ai-gateway.server";
import type {
  AiUsage,
  AnalysisRecord,
  AnalysisResult,
  JobMatchResult,
  RewriteKind,
  Suggestion,
  WritingStyle,
} from "./ai-types";
import { WRITING_STYLES } from "./ai-types";

/** Configurable plan limits — payments are not wired up yet. */
export const PLAN_LIMITS: Record<string, number> = {
  free: 10,
  premium: 200,
};

const ANALYSIS_SELECT =
  "id, created_at, source_label, resume_id, upload_id, analysis_type, overall_score, ats_score, grammar_score, formatting_score, content_score, skills_score, summary, keywords, missing_skills, recommendations, grammar_issues, suggestions, job_description, match_percentage, matched_keywords";

type AnalysisRow = {
  id: string;
  created_at: string;
  source_label: string;
  resume_id: string | null;
  upload_id: string | null;
  analysis_type: string;
  overall_score: number;
  ats_score: number;
  grammar_score: number;
  formatting_score: number;
  content_score: number;
  skills_score: number;
  summary: string | null;
  keywords: unknown;
  missing_skills: unknown;
  recommendations: unknown;
  grammar_issues: unknown;
  suggestions: unknown;
  job_description: string | null;
  match_percentage: number | null;
  matched_keywords: unknown;
};

const strList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];

function mapAnalysis(row: AnalysisRow): AnalysisRecord {
  return {
    id: row.id,
    createdAt: row.created_at,
    sourceLabel: row.source_label,
    resumeId: row.resume_id,
    uploadId: row.upload_id,
    analysisType: row.analysis_type,
    scores: {
      overall: row.overall_score,
      ats: row.ats_score,
      grammar: row.grammar_score,
      formatting: row.formatting_score,
      content: row.content_score,
      skills: row.skills_score,
    },
    summary: row.summary ?? "",
    strengths: [],
    keywords: strList(row.keywords),
    missingSkills: strList(row.missing_skills),
    recommendations: strList(row.recommendations),
    grammarIssues: Array.isArray(row.grammar_issues)
      ? (row.grammar_issues as { issue: string; fix: string }[])
      : [],
    suggestions: Array.isArray(row.suggestions) ? (row.suggestions as Suggestion[]) : [],
    jobDescription: row.job_description,
    matchPercentage: row.match_percentage,
    matchedKeywords: strList(row.matched_keywords),
  };
}

function periodStart() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

function periodLabel() {
  return new Date().toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

type AuthedContext = { supabase: SupabaseClient<Database>; userId: string };

async function readUsage(context: AuthedContext): Promise<AiUsage> {
  const { data: plan } = await context.supabase
    .from("user_plans")
    .select("plan, monthly_analysis_limit")
    .eq("user_id", context.userId)
    .maybeSingle();

  const { count } = await context.supabase
    .from("resume_analyses")
    .select("id", { count: "exact", head: true })
    .eq("user_id", context.userId)
    .gte("created_at", periodStart());

  const planName = plan?.plan ?? "free";
  const limit = plan?.monthly_analysis_limit ?? PLAN_LIMITS[planName] ?? PLAN_LIMITS["free"] ?? 10;
  const used = count ?? 0;

  return {
    plan: planName,
    limit,
    used,
    remaining: Math.max(0, limit - used),
    periodLabel: periodLabel(),
  };
}

export const getAiUsage = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AiUsage> => readUsage(context));

const asStyle = (value: unknown): WritingStyle =>
  WRITING_STYLES.includes(value as WritingStyle) ? (value as WritingStyle) : "Professional";

export const runResumeAnalysis = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      text: string;
      targetRole?: string;
      sourceLabel?: string;
      resumeId?: string | null;
      uploadId?: string | null;
      jobDescription?: string;
    }) => {
      if (!input?.text || input.text.trim().length < 80) {
        throw new Error("We need at least a few lines of resume content to analyze.");
      }
      return input;
    },
  )
  .handler(async ({ data, context }): Promise<AnalysisRecord> => {
    const usage = await readUsage(context);
    if (usage.remaining <= 0) {
      throw new Error(
        `You've used all ${usage.limit} AI analyses on the ${usage.plan} plan for ${usage.periodLabel}.`,
      );
    }

    const jobDescription = (data.jobDescription ?? "").trim();
    const analysis = await analyzeResume(data.text, data.targetRole ?? "");
    const match = jobDescription ? await matchJobDescription(data.text, jobDescription) : null;

    const { data: row, error } = await context.supabase
      .from("resume_analyses")
      .insert({
        user_id: context.userId,
        resume_id: data.resumeId ?? null,
        upload_id: data.uploadId ?? null,
        source_label: data.sourceLabel ?? "Resume",
        analysis_type: jobDescription ? "job-match" : "resume",
        overall_score: analysis.scores.overall,
        ats_score: analysis.scores.ats,
        grammar_score: analysis.scores.grammar,
        formatting_score: analysis.scores.formatting,
        content_score: analysis.scores.content,
        skills_score: analysis.scores.skills,
        summary: analysis.summary,
        keywords: analysis.keywords,
        missing_skills: analysis.missingSkills,
        recommendations: analysis.recommendations,
        grammar_issues: analysis.grammarIssues,
        bullet_improvements: [],
        suggestions: analysis.suggestions,
        job_description: jobDescription || null,
        match_percentage: match?.matchPercentage ?? null,
        matched_keywords: match?.matchedKeywords ?? [],
      })
      .select(ANALYSIS_SELECT)
      .single();

    if (error) throw new Error(error.message);
    const record = mapAnalysis(row as unknown as AnalysisRow);
    return { ...record, strengths: analysis.strengths };
  });

export const listAnalyses = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AnalysisRecord[]> => {
    const { data, error } = await context.supabase
      .from("resume_analyses")
      .select(ANALYSIS_SELECT)
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(60);
    if (error) throw new Error(error.message);
    return ((data ?? []) as unknown as AnalysisRow[]).map(mapAnalysis);
  });

export const runJobMatch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { text: string; jobDescription: string }) => {
    if (!input?.text?.trim()) throw new Error("Add resume content first.");
    if (!input?.jobDescription || input.jobDescription.trim().length < 40) {
      throw new Error("Paste a fuller job description to compare against.");
    }
    return input;
  })
  .handler(async ({ data }): Promise<JobMatchResult> =>
    matchJobDescription(data.text, data.jobDescription),
  );

export const rewriteSection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { kind: RewriteKind; content: string; style?: string; role?: string }) => {
    if (!input?.content?.trim()) throw new Error("There is nothing to rewrite yet.");
    return input;
  })
  .handler(async ({ data }) => ({
    result: await rewriteText({
      kind: data.kind,
      style: asStyle(data.style),
      content: data.content,
      role: data.role ?? "",
    }),
  }));

export const enhanceBullets = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { bullets: string[]; style?: string; role?: string }) => {
    if (!input?.bullets?.filter(Boolean).length) throw new Error("Add at least one bullet first.");
    return input;
  })
  .handler(async ({ data }) => ({
    bullets: await rewriteBullets({
      bullets: data.bullets.filter(Boolean),
      style: asStyle(data.style),
      role: data.role ?? "",
    }),
  }));

export const generateSummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { context: string; role?: string; style?: string }) => {
    if (!input?.context?.trim()) throw new Error("Add some resume content first.");
    return input;
  })
  .handler(async ({ data }) => ({
    summary: await rewriteText({
      kind: "summary",
      style: asStyle(data.style),
      content: data.context,
      role: data.role ?? "",
    }),
  }));

export type { AnalysisResult };
