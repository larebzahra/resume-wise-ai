export type EmploymentType =
  | "Full-time"
  | "Part-time"
  | "Contract"
  | "Freelance"
  | "Internship"
  | "Temporary";

export const EMPLOYMENT_TYPES: EmploymentType[] = [
  "Full-time",
  "Part-time",
  "Contract",
  "Freelance",
  "Internship",
  "Temporary",
];

export type ResumeExperience = {
  id: string;
  role: string;
  company: string;
  location: string;
  employmentType: EmploymentType | "";
  startDate: string;
  endDate: string;
  current: boolean;
  /** Responsibilities */
  bullets: string[];
  achievements: string[];
};

export type ResumeEducation = {
  id: string;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate: string;
  grade: string;
  details: string;
};

export type SkillCategory = "Technical" | "Soft Skills" | "Languages" | "Tools";

export const SKILL_CATEGORIES: SkillCategory[] = [
  "Technical",
  "Soft Skills",
  "Languages",
  "Tools",
];

export type ResumeSkill = { id: string; name: string; category: SkillCategory };

export type ResumeProject = {
  id: string;
  name: string;
  description: string;
  technologies: string;
  link: string;
  github: string;
};

export type ResumeCertification = {
  id: string;
  name: string;
  issuer: string;
  year: string;
  credentialId: string;
};

export type ResumeLanguage = { id: string; name: string; level: string };

export type ResumeAward = { id: string; title: string; issuer: string; year: string };

export type ResumeReference = {
  id: string;
  name: string;
  relation: string;
  contact: string;
};

export type ResumeContent = {
  personal: {
    fullName: string;
    headline: string;
    email: string;
    phone: string;
    location: string;
    website: string;
    linkedin: string;
    github: string;
    photoUrl: string;
  };
  summary: string;
  experience: ResumeExperience[];
  education: ResumeEducation[];
  skills: ResumeSkill[];
  projects: ResumeProject[];
  certifications: ResumeCertification[];
  languages: ResumeLanguage[];
  awards: ResumeAward[];
  interests: string[];
  references: ResumeReference[];
};

export const RESUME_TEMPLATES = [
  {
    id: "classic",
    name: "Classic Professional",
    description: "Traditional single column with serif-free headings. The safest all-round choice.",
    bestFor: "Any industry, 2+ years of experience",
    atsSafe: true,
  },
  {
    id: "minimal",
    name: "Modern Minimal",
    description: "Generous white space, quiet typography and light rules between sections.",
    bestFor: "Design-aware roles, senior individual contributors",
    atsSafe: true,
  },
  {
    id: "ats",
    name: "ATS Friendly",
    description: "Plain black-and-white structure with standard headings for strict parsers.",
    bestFor: "Large employers and online application portals",
    atsSafe: true,
  },
  {
    id: "executive",
    name: "Executive",
    description: "Wide banner header and spaced headings that emphasise leadership impact.",
    bestFor: "Directors, VPs and C-level candidates",
    atsSafe: true,
  },
  {
    id: "creative",
    name: "Creative Professional",
    description: "Accent bar, bold headings and confident colour for portfolio-led applications.",
    bestFor: "Marketing, design and content roles",
    atsSafe: true,
  },
  {
    id: "corporate",
    name: "Clean Corporate",
    description: "Boxed header with structured, evenly weighted sections.",
    bestFor: "Finance, consulting, operations",
    atsSafe: true,
  },
  {
    id: "graduate",
    name: "Graduate / Entry Level",
    description: "Centred header that puts education and projects front and centre.",
    bestFor: "Students, graduates and first jobs",
    atsSafe: true,
  },
  {
    id: "technical",
    name: "Technical / Engineering",
    description: "Compact monospace-flavoured headings with room for stacks and projects.",
    bestFor: "Software, data and engineering roles",
    atsSafe: true,
  },
  {
    id: "modern",
    name: "Modern Professional",
    description: "Balanced layout with a strong colour header. Great all-rounder.",
    bestFor: "Mid-level professionals in any field",
    atsSafe: true,
  },
  {
    id: "professional",
    name: "Simple Professional",
    description: "Clean corporate structure with a single rule under the name.",
    bestFor: "Healthcare, education, administration",
    atsSafe: true,
  },
  {
    id: "academic",
    name: "Academic / Research",
    description: "Formal centred header and understated headings for long-form CVs.",
    bestFor: "Researchers, lecturers, PhD applications",
    atsSafe: true,
  },
  {
    id: "elegant",
    name: "Elegant Serif",
    description: "Serif name and small-caps headings for a refined, classic tone.",
    bestFor: "Law, publishing, hospitality, non-profit",
    atsSafe: true,
  },
] as const;


/** localStorage key used to carry a template picked on /resume-templates. */
export const PENDING_TEMPLATE_KEY = "rwai:pending-template";

export type TemplateId = (typeof RESUME_TEMPLATES)[number]["id"];

export function isTemplateId(value: string): value is TemplateId {
  return RESUME_TEMPLATES.some((t) => t.id === value);
}

export function templateName(value: string) {
  return RESUME_TEMPLATES.find((t) => t.id === value)?.name ?? "Modern";
}

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}

export function emptyResume(fullName = "", email = ""): ResumeContent {
  return {
    personal: {
      fullName,
      headline: "",
      email,
      phone: "",
      location: "",
      website: "",
      linkedin: "",
      github: "",
      photoUrl: "",
    },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    awards: [],
    interests: [],
    references: [],
  };
}

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function strArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

function normalizeSkills(value: unknown): ResumeSkill[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    if (typeof item === "string") {
      return { id: newId(), name: item, category: "Technical" as SkillCategory };
    }
    const raw = (item ?? {}) as Partial<ResumeSkill>;
    const category = SKILL_CATEGORIES.includes(raw.category as SkillCategory)
      ? (raw.category as SkillCategory)
      : "Technical";
    return { id: str(raw.id) || newId(), name: str(raw.name), category };
  });
}

export function normalizeResume(raw: unknown, fallbackName = ""): ResumeContent {
  const base = emptyResume(fallbackName);
  if (!raw || typeof raw !== "object") return base;
  const value = raw as Record<string, unknown>;
  const personal = (value['personal'] ?? {}) as Record<string, unknown>;

  const list = <T,>(key: string, map: (item: Record<string, unknown>) => T): T[] => {
    const items = value[key];
    if (!Array.isArray(items)) return [];
    return items.map((item) => map((item ?? {}) as Record<string, unknown>));
  };

  return {
    personal: {
      fullName: str(personal['fullName'], base.personal.fullName),
      headline: str(personal['headline']),
      email: str(personal['email']),
      phone: str(personal['phone']),
      location: str(personal['location']),
      website: str(personal['website']),
      linkedin: str(personal['linkedin']),
      github: str(personal['github']),
      photoUrl: str(personal['photoUrl']),
    },
    summary: str(value['summary']),
    experience: list('experience', (job) => ({
      id: str(job['id']) || newId(),
      role: str(job['role']),
      company: str(job['company']),
      location: str(job['location']),
      employmentType: (EMPLOYMENT_TYPES as string[]).includes(str(job['employmentType']))
        ? (str(job['employmentType']) as EmploymentType)
        : "",
      startDate: str(job['startDate']),
      endDate: str(job['endDate']),
      current: job['current'] === true,
      bullets: strArray(job['bullets']),
      achievements: strArray(job['achievements']),
    })),
    education: list('education', (ed) => ({
      id: str(ed['id']) || newId(),
      degree: str(ed['degree']),
      school: str(ed['school']),
      location: str(ed['location']),
      startDate: str(ed['startDate']),
      endDate: str(ed['endDate']),
      grade: str(ed['grade']),
      details: str(ed['details']),
    })),
    skills: normalizeSkills(value['skills']),
    projects: list('projects', (pr) => ({
      id: str(pr['id']) || newId(),
      name: str(pr['name']),
      description: str(pr['description']),
      technologies: str(pr['technologies']),
      link: str(pr['link']),
      github: str(pr['github']),
    })),
    certifications: list('certifications', (c) => ({
      id: str(c['id']) || newId(),
      name: str(c['name']),
      issuer: str(c['issuer']),
      year: str(c['year']),
      credentialId: str(c['credentialId']),
    })),
    languages: list('languages', (l) => ({
      id: str(l['id']) || newId(),
      name: str(l['name']),
      level: str(l['level']),
    })),
    awards: list('awards', (a) => ({
      id: str(a['id']) || newId(),
      title: str(a['title']),
      issuer: str(a['issuer']),
      year: str(a['year']),
    })),
    interests: strArray(value['interests']),
    references: list('references', (r) => ({
      id: str(r['id']) || newId(),
      name: str(r['name']),
      relation: str(r['relation']),
      contact: str(r['contact']),
    })),
  };
}

export function skillNames(resume: ResumeContent): string[] {
  return resume.skills.map((s) => s.name).filter(Boolean);
}

export function skillsByCategory(resume: ResumeContent) {
  return SKILL_CATEGORIES.map((category) => ({
    category,
    items: resume.skills.filter((s) => s.category === category && s.name),
  })).filter((group) => group.items.length > 0);
}

export function dateRange(start: string, end: string, current?: boolean) {
  const right = current ? "Present" : end;
  return [start, right].filter(Boolean).join(" – ");
}

/** Plain-text rendering used for AI analysis and text exports. */
export function resumeToPlainText(resume: ResumeContent): string {
  const lines: string[] = [];
  const p = resume.personal;
  lines.push(p.fullName || "Unnamed candidate");
  if (p.headline) lines.push(p.headline);
  lines.push(
    [p.email, p.phone, p.location, p.website, p.linkedin, p.github].filter(Boolean).join(" | "),
  );
  if (resume.summary) lines.push("", "PROFESSIONAL SUMMARY", resume.summary);
  if (resume.experience.length) {
    lines.push("", "WORK EXPERIENCE");
    for (const job of resume.experience) {
      lines.push(
        `${job.role} — ${job.company}${job.location ? `, ${job.location}` : ""} (${dateRange(job.startDate, job.endDate, job.current)})`,
      );
      job.bullets.filter(Boolean).forEach((b) => lines.push(`• ${b}`));
      job.achievements.filter(Boolean).forEach((a) => lines.push(`• ${a}`));
    }
  }
  if (resume.education.length) {
    lines.push("", "EDUCATION");
    for (const ed of resume.education) {
      lines.push(`${ed.degree} — ${ed.school} (${dateRange(ed.startDate, ed.endDate)})`);
      if (ed.details) lines.push(ed.details);
    }
  }
  if (resume.skills.length) {
    lines.push("", "SKILLS");
    skillsByCategory(resume).forEach((group) =>
      lines.push(`${group.category}: ${group.items.map((i) => i.name).join(", ")}`),
    );
  }
  if (resume.projects.length) {
    lines.push("", "PROJECTS");
    resume.projects.forEach((pr) =>
      lines.push(
        `${pr.name}${pr.technologies ? ` (${pr.technologies})` : ""}: ${pr.description}`,
      ),
    );
  }
  if (resume.certifications.length) {
    lines.push("", "CERTIFICATIONS");
    resume.certifications.forEach((c) =>
      lines.push(`${c.name}${c.issuer ? ` — ${c.issuer}` : ""}${c.year ? ` (${c.year})` : ""}`),
    );
  }
  if (resume.languages.length) {
    lines.push(
      "",
      "LANGUAGES",
      resume.languages.map((l) => `${l.name} (${l.level})`).join(", "),
    );
  }
  if (resume.awards.length) {
    lines.push("", "AWARDS");
    resume.awards.forEach((a) =>
      lines.push(`${a.title}${a.issuer ? ` — ${a.issuer}` : ""}${a.year ? ` (${a.year})` : ""}`),
    );
  }
  if (resume.interests.length) lines.push("", "INTERESTS", resume.interests.join(", "));
  if (resume.references.length) {
    lines.push("", "REFERENCES");
    resume.references.forEach((r) =>
      lines.push(`${r.name} — ${r.relation}${r.contact ? `, ${r.contact}` : ""}`),
    );
  }
  return lines.join("\n");
}

export function scoreTone(score: number) {
  if (score >= 80) return "success" as const;
  if (score >= 60) return "warning" as const;
  return "destructive" as const;
}
