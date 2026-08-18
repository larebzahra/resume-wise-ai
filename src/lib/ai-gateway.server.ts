/** Domain-level AI features. Provider-agnostic: everything goes through chatJson(). */
import { chatJson } from "./ai-provider.server";
import type {
  AnalysisResult,
  GrammarIssue,
  JobMatchResult,
  RewriteKind,
  Suggestion,
  SuggestionCategory,
  WritingStyle,
} from "./ai-types";

const clamp = (value: unknown) => {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return 0;
  return Math.min(100, Math.max(0, n));
};

const text = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback);

const toStringList = (value: unknown, limit = 20): string[] =>
  Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string" && v.trim().length > 0).slice(0, limit)
    : [];

const CATEGORIES: SuggestionCategory[] = ["summary", "bullet", "skill", "ats", "general"];

function normalizeSuggestions(value: unknown): Suggestion[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .slice(0, 24)
    .map((item, index) => {
      const category = CATEGORIES.includes(item["category"] as SuggestionCategory)
        ? (item["category"] as SuggestionCategory)
        : "general";
      const suggestion: Suggestion = {
        id: `s${index + 1}`,
        category,
        title: text(item["title"], "Improvement"),
        detail: text(item["detail"]),
      };
      const original = text(item["original"]);
      const improved = text(item["improved"]);
      const skill = text(item["skill"]);
      if (original) suggestion.original = original;
      if (improved) suggestion.improved = improved;
      if (skill) suggestion.skill = skill;
      return suggestion;
    })
    .filter((s) => s.title || s.detail);
}

function normalizeGrammar(value: unknown): GrammarIssue[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((g): g is Record<string, unknown> => Boolean(g) && typeof g === "object")
    .slice(0, 15)
    .map((g) => ({ issue: text(g["issue"]), fix: text(g["fix"]) }))
    .filter((g) => g.issue);
}

const ANALYSIS_SYSTEM = `You are a senior technical recruiter and ATS specialist. Grade resumes strictly and honestly.
Return ONLY JSON with this exact shape:
{
  "overallScore": 0-100,
  "atsScore": 0-100,
  "grammarScore": 0-100,
  "formattingScore": 0-100,
  "contentScore": 0-100,
  "skillsScore": 0-100,
  "summary": "2-3 sentence verdict covering clarity, readability and professional writing",
  "strengths": ["specific strengths"],
  "keywords": ["keywords the resume should rank for"],
  "missingSkills": ["missing technical or soft skills"],
  "recommendations": ["specific, actionable improvements"],
  "grammarIssues": [{"issue": "...", "fix": "..."}],
  "suggestions": [
    {"category": "summary", "title": "...", "detail": "why", "improved": "full rewritten professional summary"},
    {"category": "bullet", "title": "...", "detail": "why", "original": "EXACT bullet text copied verbatim from the resume", "improved": "stronger rewrite with an action verb and measurable impact"},
    {"category": "skill", "title": "...", "detail": "why", "skill": "Skill name"},
    {"category": "ats", "title": "...", "detail": "how to improve ATS compatibility"},
    {"category": "general", "title": "...", "detail": "..."}
  ]
}
Rules: judge ATS compatibility, grammar and spelling, professional writing, clarity, readability, formatting consistency, keyword optimisation, action verbs, skills coverage, section completeness and contact information validity.
For "bullet" suggestions the "original" MUST be copied character-for-character from the resume text. Never invent employers, dates or metrics that are not implied. Be concrete, never generic.`;

export async function analyzeResume(
  resumeText: string,
  targetRole: string,
): Promise<AnalysisResult> {
  const result = await chatJson<Record<string, unknown>>([
    { role: "system", content: ANALYSIS_SYSTEM },
    {
      role: "user",
      content: `Target role: ${targetRole || "not specified"}\n\nResume:\n"""\n${resumeText.slice(0, 18000)}\n"""`,
    },
  ]);

  return {
    scores: {
      overall: clamp(result["overallScore"]),
      ats: clamp(result["atsScore"]),
      grammar: clamp(result["grammarScore"]),
      formatting: clamp(result["formattingScore"]),
      content: clamp(result["contentScore"]),
      skills: clamp(result["skillsScore"]),
    },
    summary: text(result["summary"]),
    strengths: toStringList(result["strengths"], 10),
    keywords: toStringList(result["keywords"], 25),
    missingSkills: toStringList(result["missingSkills"], 15),
    recommendations: toStringList(result["recommendations"], 15),
    grammarIssues: normalizeGrammar(result["grammarIssues"]),
    suggestions: normalizeSuggestions(result["suggestions"]),
  };
}

export async function matchJobDescription(
  resumeText: string,
  jobDescription: string,
): Promise<JobMatchResult> {
  const result = await chatJson<Record<string, unknown>>([
    {
      role: "system",
      content: `You are an ATS keyword engine. Compare a resume with a job description and return ONLY JSON:
{"matchPercentage": 0-100, "matchedKeywords": [], "missingKeywords": [], "recommendedKeywords": [], "improvements": ["specific resume edits that raise the match"]}
Keywords must be short (1-4 words) and taken from the job description's real requirements.`,
    },
    {
      role: "user",
      content: `Job description:\n"""\n${jobDescription.slice(0, 8000)}\n"""\n\nResume:\n"""\n${resumeText.slice(0, 14000)}\n"""`,
    },
  ]);

  return {
    matchPercentage: clamp(result["matchPercentage"]),
    matchedKeywords: toStringList(result["matchedKeywords"], 40),
    missingKeywords: toStringList(result["missingKeywords"], 40),
    recommendedKeywords: toStringList(result["recommendedKeywords"], 25),
    improvements: toStringList(result["improvements"], 15),
  };
}

const STYLE_GUIDE: Record<WritingStyle, string> = {
  Professional: "polished, confident, industry-standard corporate tone",
  Executive: "senior leadership voice focused on strategy, scale, P&L and business outcomes",
  "Entry Level": "eager early-career tone emphasising learning, coursework, projects and transferable skills",
  Technical: "precise engineering tone naming technologies, systems, scale and measurable performance",
  Creative: "energetic, distinctive voice that still stays ATS friendly",
};

const KIND_GUIDE: Record<RewriteKind, string> = {
  summary: "a professional resume summary of 2-4 sentences",
  experience: "work-experience bullet points",
  project: "a project description of 1-3 sentences",
  achievement: "achievement statements with measurable impact",
};

export async function rewriteText(params: {
  kind: RewriteKind;
  style: WritingStyle;
  content: string;
  role: string;
}): Promise<string> {
  const result = await chatJson<{ result?: string }>([
    {
      role: "system",
      content: `You rewrite resume content. Return ONLY JSON {"result": string}. Produce ${KIND_GUIDE[params.kind]} in a ${STYLE_GUIDE[params.style]}. Use strong action verbs, active voice and measurable impact where plausible. Keep it ATS friendly and never invent employers, dates or fake metrics.`,
    },
    {
      role: "user",
      content: `Target role: ${params.role || "general"}\n\nContent:\n${params.content.slice(0, 8000)}`,
    },
  ]);
  return text(result.result);
}

export async function rewriteBullets(params: {
  bullets: string[];
  style: WritingStyle;
  role: string;
}): Promise<string[]> {
  const result = await chatJson<{ bullets?: unknown }>([
    {
      role: "system",
      content: `Rewrite resume bullet points. Return ONLY JSON {"bullets": string[]} with exactly the same number of items and in the same order. Use a ${STYLE_GUIDE[params.style]}. Start each with a strong action verb, replace passive language, and add measurable impact only where plausible. Never invent employers or dates.`,
    },
    {
      role: "user",
      content: `Target role: ${params.role || "general"}\n\nBullets:\n${params.bullets.join("\n")}`,
    },
  ]);
  const bullets = Array.isArray(result.bullets) ? result.bullets.map((b) => String(b)) : [];
  return bullets.length === params.bullets.length ? bullets : params.bullets;
}
