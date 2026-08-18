import { Plus, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BulletListEditor,
  EmptyState,
  RepeaterItem,
  TextAreaField,
  TextField,
} from "./fields";
import {
  EMPLOYMENT_TYPES,
  SKILL_CATEGORIES,
  newId,
  type EmploymentType,
  type ResumeContent,
  type SkillCategory,
} from "@/lib/resume";
import type { FieldErrors } from "@/lib/resume-validation";

export type StepProps = {
  resume: ResumeContent;
  update: (updater: (current: ResumeContent) => ResumeContent) => void;
  errors: FieldErrors;
};


const REORDERABLE = [
  "experience",
  "education",
  "projects",
  "certifications",
  "languages",
  "awards",
  "references",
] as const;

type ReorderableKey = (typeof REORDERABLE)[number];

/** Move-up / move-down handlers for a repeater entry, disabled at list bounds. */
function moveProps(
  update: StepProps["update"],
  key: ReorderableKey,
  index: number,
  length: number,
) {
  const move = (to: number) =>
    update((current) => {
      const list = [...current[key]] as ResumeContent[ReorderableKey];
      const item = list[index];
      const target = list[to];
      if (!item || !target) return current;
      list[index] = target as never;
      list[to] = item as never;
      return { ...current, [key]: list };
    });
  return {
    onMoveUp: index > 0 ? () => move(index - 1) : undefined,
    onMoveDown: index < length - 1 ? () => move(index + 1) : undefined,
  };
}

export function PersonalStep({ resume, update, errors }: StepProps) {
  const set = (key: keyof ResumeContent["personal"], value: string) =>
    update((current) => ({ ...current, personal: { ...current.personal, [key]: value } }));
  const p = resume.personal;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField
        label="Full name"
        required
        value={p.fullName}
        onChange={(v) => set("fullName", v)}
        placeholder="Amara Okafor"
        error={errors['fullName']}
      />
      <TextField
        label="Professional title"
        required
        value={p.headline}
        onChange={(v) => set("headline", v)}
        placeholder="Senior Product Designer"
        error={errors['headline']}
      />
      <TextField
        label="Email"
        required
        type="email"
        value={p.email}
        onChange={(v) => set("email", v)}
        placeholder="you@example.com"
        error={errors['email']}
      />
      <TextField
        label="Phone number"
        required
        value={p.phone}
        onChange={(v) => set("phone", v)}
        placeholder="+44 7700 900123"
        error={errors['phone']}
      />
      <TextField
        label="Address"
        value={p.location}
        onChange={(v) => set("location", v)}
        placeholder="London, United Kingdom"
        className="sm:col-span-2"
      />
      <TextField
        label="LinkedIn"
        value={p.linkedin}
        onChange={(v) => set("linkedin", v)}
        placeholder="linkedin.com/in/username"
        error={errors['linkedin']}
      />
      <TextField
        label="Portfolio website"
        value={p.website}
        onChange={(v) => set("website", v)}
        placeholder="yoursite.com"
        error={errors['website']}
      />
      <TextField
        label="GitHub"
        value={p.github}
        onChange={(v) => set("github", v)}
        placeholder="github.com/username"
        error={errors['github']}
      />
      <TextField
        label="Profile photo URL (optional)"
        value={p.photoUrl}
        onChange={(v) => set("photoUrl", v)}
        placeholder="https://…"
        hint="Leave empty for maximum ATS compatibility."
      />
    </div>
  );
}

export function SummaryStep({ resume, update, errors }: StepProps) {
  return (
    <TextAreaField
      label="Professional summary"
      rows={8}
      value={resume.summary}
      onChange={(v) => update((current) => ({ ...current, summary: v }))}
      placeholder="Product designer with 7 years of experience shipping B2B SaaS products…"
      error={errors['summary']}
      hint="Two to four sentences covering your role, experience and biggest strengths."
    />
  );
}

export function ExperienceStep({ resume, update, errors }: StepProps) {
  const setJob = (id: string, patch: Partial<ResumeContent["experience"][number]>) =>
    update((current) => ({
      ...current,
      experience: current.experience.map((job) => (job.id === id ? { ...job, ...patch } : job)),
    }));

  const add = () =>
    update((current) => ({
      ...current,
      experience: [
        ...current.experience,
        {
          id: newId(),
          role: "",
          company: "",
          location: "",
          employmentType: "" as const,
          startDate: "",
          endDate: "",
          current: false,
          bullets: [""],
          achievements: [],
        },
      ],
    }));

  return (
    <div className="space-y-4">
      {resume.experience.length === 0 ? (
        <EmptyState
          title="No work experience yet"
          body="Add your most recent role first — recruiters read top-down."
          action={
            <Button type="button" onClick={add}>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add experience
            </Button>
          }
        />
      ) : null}

      {resume.experience.map((job, index) => (
        <RepeaterItem
          key={job.id}
          title={job.role || job.company || `Experience ${index + 1}`}
          {...moveProps(update, "experience", index, resume.experience.length)}
          onRemove={() =>
            update((current) => ({
              ...current,
              experience: current.experience.filter((e) => e.id !== job.id),
            }))
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Job title"
              required
              value={job.role}
              onChange={(v) => setJob(job.id, { role: v })}
              error={errors[`${job.id}.role`]}
            />
            <TextField
              label="Company name"
              required
              value={job.company}
              onChange={(v) => setJob(job.id, { company: v })}
              error={errors[`${job.id}.company`]}
            />
            <TextField
              label="Location"
              value={job.location}
              onChange={(v) => setJob(job.id, { location: v })}
            />
            <div className="space-y-1.5">
              <Label>Employment type</Label>
              <Select
                {...(job.employmentType ? { value: job.employmentType } : {})}
                onValueChange={(v) => setJob(job.id, { employmentType: v as EmploymentType })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {EMPLOYMENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <TextField
              label="Start date"
              type="month"
              required
              value={job.startDate}
              onChange={(v) => setJob(job.id, { startDate: v })}
              error={errors[`${job.id}.startDate`]}
            />
            <TextField
              label="End date"
              type="month"
              value={job.current ? "" : job.endDate}
              onChange={(v) => setJob(job.id, { endDate: v })}
              error={errors[`${job.id}.endDate`]}
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={job.current}
              onCheckedChange={(checked) =>
                setJob(job.id, { current: checked === true, endDate: checked === true ? "" : job.endDate })
              }
            />
            I currently work here
          </label>

          <BulletListEditor
            label="Responsibilities"
            items={job.bullets}
            onChange={(items) => setJob(job.id, { bullets: items })}
            addLabel="Add responsibility"
            placeholder="Led weekly discovery sessions with 3 product squads…"
          />
          <BulletListEditor
            label="Achievements"
            items={job.achievements}
            onChange={(items) => setJob(job.id, { achievements: items })}
            addLabel="Add achievement"
            placeholder="Increased activation by 24% in two quarters…"
          />
        </RepeaterItem>
      ))}

      {resume.experience.length ? (
        <Button type="button" variant="outline" onClick={add}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add another experience
        </Button>
      ) : null}
    </div>
  );
}

export function EducationStep({ resume, update, errors }: StepProps) {
  const setEd = (id: string, patch: Partial<ResumeContent["education"][number]>) =>
    update((current) => ({
      ...current,
      education: current.education.map((ed) => (ed.id === id ? { ...ed, ...patch } : ed)),
    }));

  const add = () =>
    update((current) => ({
      ...current,
      education: [
        ...current.education,
        {
          id: newId(),
          degree: "",
          school: "",
          location: "",
          startDate: "",
          endDate: "",
          grade: "",
          details: "",
        },
      ],
    }));

  return (
    <div className="space-y-4">
      {resume.education.length === 0 ? (
        <EmptyState
          title="No education added"
          body="Add degrees, diplomas or bootcamps you have completed."
          action={
            <Button type="button" onClick={add}>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add education
            </Button>
          }
        />
      ) : null}

      {resume.education.map((ed, index) => (
        <RepeaterItem
          key={ed.id}
          title={ed.degree || ed.school || `Education ${index + 1}`}
          {...moveProps(update, "education", index, resume.education.length)}
          onRemove={() =>
            update((current) => ({
              ...current,
              education: current.education.filter((e) => e.id !== ed.id),
            }))
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Degree / qualification"
              required
              value={ed.degree}
              onChange={(v) => setEd(ed.id, { degree: v })}
              error={errors[`${ed.id}.degree`]}
            />
            <TextField
              label="School"
              required
              value={ed.school}
              onChange={(v) => setEd(ed.id, { school: v })}
              error={errors[`${ed.id}.school`]}
            />
            <TextField
              label="Location"
              value={ed.location}
              onChange={(v) => setEd(ed.id, { location: v })}
            />
            <TextField
              label="Grade / result"
              value={ed.grade}
              onChange={(v) => setEd(ed.id, { grade: v })}
              placeholder="First class honours"
            />
            <TextField
              label="Start date"
              type="month"
              value={ed.startDate}
              onChange={(v) => setEd(ed.id, { startDate: v })}
            />
            <TextField
              label="End date"
              type="month"
              value={ed.endDate}
              onChange={(v) => setEd(ed.id, { endDate: v })}
              error={errors[`${ed.id}.endDate`]}
            />
          </div>
          <TextAreaField
            label="Details (optional)"
            rows={3}
            value={ed.details}
            onChange={(v) => setEd(ed.id, { details: v })}
            placeholder="Relevant modules, thesis, honours…"
          />
        </RepeaterItem>
      ))}

      {resume.education.length ? (
        <Button type="button" variant="outline" onClick={add}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add another education
        </Button>
      ) : null}
    </div>
  );
}

export function SkillsStep({ resume, update }: StepProps) {
  const [draft, setDraft] = useState("");
  const [category, setCategory] = useState<SkillCategory>("Technical");

  const addSkill = () => {
    const name = draft.trim();
    if (!name) return;
    update((current) => ({
      ...current,
      skills: [...current.skills, { id: newId(), name, category }],
    }));
    setDraft("");
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="skill-input">Skill</Label>
          <Input
            id="skill-input"
            value={draft}
            placeholder="Figma, TypeScript, Stakeholder management…"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSkill();
              }
            }}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Category</Label>
          <Select value={category} onValueChange={(v) => setCategory(v as SkillCategory)}>
            <SelectTrigger className="sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SKILL_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="button" onClick={addSkill}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add
        </Button>
      </div>

      {resume.skills.length === 0 ? (
        <EmptyState
          title="No skills yet"
          body="Add the skills that appear in the job descriptions you are targeting."
        />
      ) : (
        <div className="space-y-4">
          {SKILL_CATEGORIES.map((cat) => {
            const items = resume.skills.filter((s) => s.category === cat);
            if (!items.length) return null;
            return (
              <div key={cat}>
                <p className="text-sm font-semibold">{cat}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <Badge key={skill.id} variant="secondary" className="gap-1 py-1.5 pl-3 pr-1.5">
                      {skill.name}
                      <button
                        type="button"
                        aria-label={`Remove ${skill.name}`}
                        className="rounded-full p-0.5 transition-colors hover:bg-background"
                        onClick={() =>
                          update((current) => ({
                            ...current,
                            skills: current.skills.filter((s) => s.id !== skill.id),
                          }))
                        }
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ProjectsStep({ resume, update }: StepProps) {
  const setProject = (id: string, patch: Partial<ResumeContent["projects"][number]>) =>
    update((current) => ({
      ...current,
      projects: current.projects.map((pr) => (pr.id === id ? { ...pr, ...patch } : pr)),
    }));

  const add = () =>
    update((current) => ({
      ...current,
      projects: [
        ...current.projects,
        { id: newId(), name: "", description: "", technologies: "", link: "", github: "" },
      ],
    }));

  return (
    <div className="space-y-4">
      {resume.projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          body="Projects are a strong signal for career changers and technical roles."
          action={
            <Button type="button" onClick={add}>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add project
            </Button>
          }
        />
      ) : null}

      {resume.projects.map((pr, index) => (
        <RepeaterItem
          key={pr.id}
          title={pr.name || `Project ${index + 1}`}
          {...moveProps(update, "projects", index, resume.projects.length)}
          onRemove={() =>
            update((current) => ({
              ...current,
              projects: current.projects.filter((p) => p.id !== pr.id),
            }))
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Title" value={pr.name} onChange={(v) => setProject(pr.id, { name: v })} />
            <TextField
              label="Technologies used"
              value={pr.technologies}
              onChange={(v) => setProject(pr.id, { technologies: v })}
              placeholder="React, Supabase, Tailwind"
            />
            <TextField
              label="Project link"
              value={pr.link}
              onChange={(v) => setProject(pr.id, { link: v })}
              placeholder="https://…"
            />
            <TextField
              label="GitHub link"
              value={pr.github}
              onChange={(v) => setProject(pr.id, { github: v })}
              placeholder="https://github.com/…"
            />
          </div>
          <TextAreaField
            label="Description"
            rows={3}
            value={pr.description}
            onChange={(v) => setProject(pr.id, { description: v })}
          />
        </RepeaterItem>
      ))}

      {resume.projects.length ? (
        <Button type="button" variant="outline" onClick={add}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add another project
        </Button>
      ) : null}
    </div>
  );
}

export function CertificationsStep({ resume, update }: StepProps) {
  const setItem = (id: string, patch: Partial<ResumeContent["certifications"][number]>) =>
    update((current) => ({
      ...current,
      certifications: current.certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));

  const add = () =>
    update((current) => ({
      ...current,
      certifications: [
        ...current.certifications,
        { id: newId(), name: "", issuer: "", year: "", credentialId: "" },
      ],
    }));

  return (
    <div className="space-y-4">
      {resume.certifications.length === 0 ? (
        <EmptyState
          title="No certifications"
          body="Add licences or certifications relevant to your target role."
          action={
            <Button type="button" onClick={add}>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add certification
            </Button>
          }
        />
      ) : null}

      {resume.certifications.map((c, index) => (
        <RepeaterItem
          key={c.id}
          title={c.name || `Certification ${index + 1}`}
          {...moveProps(update, "certifications", index, resume.certifications.length)}
          onRemove={() =>
            update((current) => ({
              ...current,
              certifications: current.certifications.filter((item) => item.id !== c.id),
            }))
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Name" value={c.name} onChange={(v) => setItem(c.id, { name: v })} />
            <TextField label="Issuer" value={c.issuer} onChange={(v) => setItem(c.id, { issuer: v })} />
            <TextField label="Year" value={c.year} onChange={(v) => setItem(c.id, { year: v })} />
            <TextField
              label="Credential ID"
              value={c.credentialId}
              onChange={(v) => setItem(c.id, { credentialId: v })}
            />
          </div>
        </RepeaterItem>
      ))}

      {resume.certifications.length ? (
        <Button type="button" variant="outline" onClick={add}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add another certification
        </Button>
      ) : null}
    </div>
  );
}

export function LanguagesStep({ resume, update }: StepProps) {
  const setItem = (id: string, patch: Partial<ResumeContent["languages"][number]>) =>
    update((current) => ({
      ...current,
      languages: current.languages.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));

  const add = () =>
    update((current) => ({
      ...current,
      languages: [...current.languages, { id: newId(), name: "", level: "" }],
    }));

  return (
    <div className="space-y-4">
      {resume.languages.length === 0 ? (
        <EmptyState
          title="No languages"
          body="List languages you speak and your proficiency level."
          action={
            <Button type="button" onClick={add}>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add language
            </Button>
          }
        />
      ) : null}

      {resume.languages.map((l, index) => (
        <RepeaterItem
          key={l.id}
          title={l.name || `Language ${index + 1}`}
          {...moveProps(update, "languages", index, resume.languages.length)}
          onRemove={() =>
            update((current) => ({
              ...current,
              languages: current.languages.filter((item) => item.id !== l.id),
            }))
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Language" value={l.name} onChange={(v) => setItem(l.id, { name: v })} />
            <TextField
              label="Proficiency"
              value={l.level}
              onChange={(v) => setItem(l.id, { level: v })}
              placeholder="Native, Fluent, Conversational"
            />
          </div>
        </RepeaterItem>
      ))}

      {resume.languages.length ? (
        <Button type="button" variant="outline" onClick={add}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add another language
        </Button>
      ) : null}
    </div>
  );
}

export function ExtrasStep({ resume, update }: StepProps) {
  const [interest, setInterest] = useState("");

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Awards (optional)</h3>
        {resume.awards.map((a, index) => (
          <RepeaterItem
            key={a.id}
            title={a.title || `Award ${index + 1}`}
            {...moveProps(update, "awards", index, resume.awards.length)}
            onRemove={() =>
              update((current) => ({
                ...current,
                awards: current.awards.filter((item) => item.id !== a.id),
              }))
            }
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                label="Title"
                value={a.title}
                onChange={(v) =>
                  update((current) => ({
                    ...current,
                    awards: current.awards.map((item) =>
                      item.id === a.id ? { ...item, title: v } : item,
                    ),
                  }))
                }
              />
              <TextField
                label="Issuer"
                value={a.issuer}
                onChange={(v) =>
                  update((current) => ({
                    ...current,
                    awards: current.awards.map((item) =>
                      item.id === a.id ? { ...item, issuer: v } : item,
                    ),
                  }))
                }
              />
              <TextField
                label="Year"
                value={a.year}
                onChange={(v) =>
                  update((current) => ({
                    ...current,
                    awards: current.awards.map((item) =>
                      item.id === a.id ? { ...item, year: v } : item,
                    ),
                  }))
                }
              />
            </div>
          </RepeaterItem>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            update((current) => ({
              ...current,
              awards: [...current.awards, { id: newId(), title: "", issuer: "", year: "" }],
            }))
          }
        >
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add award
        </Button>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Interests (optional)</h3>
        <div className="flex gap-2">
          <Input
            value={interest}
            aria-label="Interest"
            placeholder="Mentoring, trail running…"
            onChange={(e) => setInterest(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              const value = interest.trim();
              if (!value) return;
              update((current) => ({ ...current, interests: [...current.interests, value] }));
              setInterest("");
            }}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const value = interest.trim();
              if (!value) return;
              update((current) => ({ ...current, interests: [...current.interests, value] }));
              setInterest("");
            }}
          >
            Add
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {resume.interests.map((item, index) => (
            <Badge key={`${item}-${index}`} variant="secondary" className="gap-1 py-1.5 pl-3 pr-1.5">
              {item}
              <button
                type="button"
                aria-label={`Remove ${item}`}
                className="rounded-full p-0.5 hover:bg-background"
                onClick={() =>
                  update((current) => ({
                    ...current,
                    interests: current.interests.filter((_, i) => i !== index),
                  }))
                }
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </Badge>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">References (optional)</h3>
        {resume.references.map((r, index) => (
          <RepeaterItem
            key={r.id}
            title={r.name || `Reference ${index + 1}`}
            {...moveProps(update, "references", index, resume.references.length)}
            onRemove={() =>
              update((current) => ({
                ...current,
                references: current.references.filter((item) => item.id !== r.id),
              }))
            }
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                label="Name"
                value={r.name}
                onChange={(v) =>
                  update((current) => ({
                    ...current,
                    references: current.references.map((item) =>
                      item.id === r.id ? { ...item, name: v } : item,
                    ),
                  }))
                }
              />
              <TextField
                label="Relationship"
                value={r.relation}
                onChange={(v) =>
                  update((current) => ({
                    ...current,
                    references: current.references.map((item) =>
                      item.id === r.id ? { ...item, relation: v } : item,
                    ),
                  }))
                }
              />
              <TextField
                label="Contact"
                value={r.contact}
                onChange={(v) =>
                  update((current) => ({
                    ...current,
                    references: current.references.map((item) =>
                      item.id === r.id ? { ...item, contact: v } : item,
                    ),
                  }))
                }
              />
            </div>
          </RepeaterItem>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            update((current) => ({
              ...current,
              references: [...current.references, { id: newId(), name: "", relation: "", contact: "" }],
            }))
          }
        >
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> Add reference
        </Button>
      </section>
    </div>
  );
}
