import type { Suggestion } from "./ai-types";
import { newId, type ResumeContent, type SkillCategory } from "./resume";

/** Applies an AI suggestion to a builder resume. Returns the same object when nothing matched. */
export function applySuggestion(resume: ResumeContent, suggestion: Suggestion): ResumeContent {
  if (suggestion.category === "summary" && suggestion.improved) {
    return { ...resume, summary: suggestion.improved };
  }

  if (suggestion.category === "skill" && suggestion.skill) {
    const name = suggestion.skill.trim();
    if (!name || resume.skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      return resume;
    }
    const category: SkillCategory = "Technical";
    return { ...resume, skills: [...resume.skills, { id: newId(), name, category }] };
  }

  if (suggestion.category === "bullet" && suggestion.original && suggestion.improved) {
    const original = suggestion.original.trim();
    const improved = suggestion.improved.trim();
    const swap = (value: string) => (value.trim() === original ? improved : value);

    return {
      ...resume,
      experience: resume.experience.map((job) => ({
        ...job,
        bullets: job.bullets.map(swap),
        achievements: job.achievements.map(swap),
      })),
      projects: resume.projects.map((project) => ({
        ...project,
        description: swap(project.description),
      })),
    };
  }

  return resume;
}

export function applySuggestions(resume: ResumeContent, suggestions: Suggestion[]): ResumeContent {
  return suggestions.reduce((acc, suggestion) => applySuggestion(acc, suggestion), resume);
}
