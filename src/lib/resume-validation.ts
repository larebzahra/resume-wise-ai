import type { ResumeContent } from "./resume";

export type FieldErrors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const PHONE_RE = /^\+?[\d\s().-]{7,20}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;

export function isValidEmail(value: string) {
  return EMAIL_RE.test(value.trim());
}

export function isValidPhone(value: string) {
  return PHONE_RE.test(value.trim());
}

export function monthValue(value: string) {
  return MONTH_RE.test(value) ? value : "";
}

export function compareMonths(start: string, end: string) {
  if (!MONTH_RE.test(start) || !MONTH_RE.test(end)) return 0;
  return start.localeCompare(end);
}

/** Validation for the Personal Information step. */
export function validatePersonal(resume: ResumeContent): FieldErrors {
  const errors: FieldErrors = {};
  const p = resume.personal;
  if (!p.fullName.trim()) errors['fullName'] = "Full name is required.";
  if (!p.headline.trim()) errors['headline'] = "Professional title is required.";
  if (!p.email.trim()) errors['email'] = "Email is required.";
  else if (!isValidEmail(p.email)) errors['email'] = "Enter a valid email address.";
  if (!p.phone.trim()) errors['phone'] = "Phone number is required.";
  else if (!isValidPhone(p.phone))
    errors['phone'] = "Enter a valid phone number (digits, spaces, + and - only).";
  const urlFields: Array<[keyof typeof p, string]> = [
    ["website", "Portfolio website"],
    ["linkedin", "LinkedIn URL"],
    ["github", "GitHub URL"],
  ];
  for (const [key, label] of urlFields) {
    const value = String(p[key] ?? "").trim();
    if (value && !/^(https?:\/\/|www\.)\S+\.\S+/i.test(value)) {
      errors[key as string] = `${label} must be a valid link.`;
    }
  }
  return errors;
}

export function validateExperience(resume: ResumeContent): FieldErrors {
  const errors: FieldErrors = {};
  resume.experience.forEach((job) => {
    if (!job.role.trim()) errors[`${job.id}.role`] = "Job title is required.";
    if (!job.company.trim()) errors[`${job.id}.company`] = "Company name is required.";
    if (!job.startDate) errors[`${job.id}.startDate`] = "Start date is required.";
    if (!job.current && !job.endDate) errors[`${job.id}.endDate`] = "Add an end date or mark as current.";
    if (!job.current && job.startDate && job.endDate && compareMonths(job.startDate, job.endDate) > 0) {
      errors[`${job.id}.endDate`] = "End date must be after the start date.";
    }
  });
  return errors;
}

export function validateEducation(resume: ResumeContent): FieldErrors {
  const errors: FieldErrors = {};
  resume.education.forEach((ed) => {
    if (!ed.degree.trim()) errors[`${ed.id}.degree`] = "Degree is required.";
    if (!ed.school.trim()) errors[`${ed.id}.school`] = "School is required.";
    if (ed.startDate && ed.endDate && compareMonths(ed.startDate, ed.endDate) > 0) {
      errors[`${ed.id}.endDate`] = "End date must be after the start date.";
    }
  });
  return errors;
}

export function validateSummary(resume: ResumeContent): FieldErrors {
  const errors: FieldErrors = {};
  if (resume.summary.trim().length > 0 && resume.summary.trim().length < 40) {
    errors['summary'] = "Aim for at least 40 characters so recruiters get context.";
  }
  return errors;
}

export function resumeCompletion(resume: ResumeContent) {
  const checks = [
    Boolean(resume.personal.fullName && resume.personal.email),
    Boolean(resume.summary.trim()),
    resume.experience.length > 0,
    resume.education.length > 0,
    resume.skills.length > 0,
    resume.projects.length + resume.certifications.length > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
