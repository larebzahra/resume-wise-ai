/** Shared, client-safe types for the AI analysis engine. */

export const WRITING_STYLES = [
  "Professional",
  "Executive",
  "Entry Level",
  "Technical",
  "Creative",
] as const;

export type WritingStyle = (typeof WRITING_STYLES)[number];

export type RewriteKind = "summary" | "experience" | "project" | "achievement";

export type AnalysisScores = {
  overall: number;
  ats: number;
  grammar: number;
  formatting: number;
  content: number;
  skills: number;
};

export type SuggestionCategory = "summary" | "bullet" | "skill" | "ats" | "general";

export type Suggestion = {
  id: string;
  category: SuggestionCategory;
  title: string;
  detail: string;
  /** Text currently in the resume (bullet suggestions). */
  original?: string;
  /** Replacement text (summary / bullet suggestions). */
  improved?: string;
  /** Skill to add (skill suggestions). */
  skill?: string;
};

export type GrammarIssue = { issue: string; fix: string };

export type AnalysisResult = {
  scores: AnalysisScores;
  summary: string;
  strengths: string[];
  keywords: string[];
  missingSkills: string[];
  recommendations: string[];
  grammarIssues: GrammarIssue[];
  suggestions: Suggestion[];
};

export type AnalysisRecord = AnalysisResult & {
  id: string;
  createdAt: string;
  sourceLabel: string;
  resumeId: string | null;
  uploadId: string | null;
  analysisType: string;
  jobDescription: string | null;
  matchPercentage: number | null;
  matchedKeywords: string[];
};

export type JobMatchResult = {
  matchPercentage: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  recommendedKeywords: string[];
  improvements: string[];
};

export type AiUsage = {
  plan: string;
  limit: number;
  used: number;
  remaining: number;
  periodLabel: string;
};

/** Suggestions that can be applied automatically to a builder resume. */
export function isApplicable(suggestion: Suggestion) {
  if (suggestion.category === "summary") return Boolean(suggestion.improved);
  if (suggestion.category === "bullet") return Boolean(suggestion.original && suggestion.improved);
  if (suggestion.category === "skill") return Boolean(suggestion.skill);
  return false;
}
