import { cn } from "@/lib/utils";
import {
  dateRange,
  skillsByCategory,
  type ResumeContent,
  type TemplateId,
} from "@/lib/resume";

type TemplateStyle = {
  accent: string;
  headerVariant: "band" | "plain" | "rule" | "bar" | "centered" | "boxed" | "sidebar-rule";
  headingVariant: "rule" | "filled" | "underline" | "plain";
  headingClass: string;
  nameClass: string;
  bodyClass: string;
  sectionSpacing: string;
};

const BASE: Omit<TemplateStyle, "accent" | "headerVariant" | "headingVariant"> = {
  headingClass: "text-[11px] font-bold uppercase tracking-[0.14em]",
  nameClass: "text-[26px] font-extrabold",
  bodyClass: "font-sans",
  sectionSpacing: "mt-5",
};

const STYLES: Record<TemplateId, TemplateStyle> = {
  modern: {
    ...BASE,
    accent: "#2563eb",
    headerVariant: "band",
    headingVariant: "rule",
  },
  professional: {
    ...BASE,
    accent: "#0f766e",
    headerVariant: "rule",
    headingVariant: "rule",
    nameClass: "text-[26px] font-bold",
    headingClass: "text-[11px] font-bold uppercase tracking-[0.16em]",
  },
  executive: {
    ...BASE,
    accent: "#1e3a8a",
    headerVariant: "band",
    headingVariant: "underline",
    nameClass: "text-[29px] font-extrabold tracking-tight",
    headingClass: "text-[11px] font-bold uppercase tracking-[0.24em]",
    sectionSpacing: "mt-6",
  },
  minimal: {
    ...BASE,
    accent: "#475569",
    headerVariant: "plain",
    headingVariant: "plain",
    nameClass: "text-[24px] font-semibold tracking-tight",
    headingClass: "text-[10px] font-semibold uppercase tracking-[0.28em]",
    sectionSpacing: "mt-6",
  },
  classic: {
    ...BASE,
    accent: "#1f2937",
    headerVariant: "rule",
    headingVariant: "rule",
    nameClass: "text-[26px] font-bold",
    headingClass: "text-[11px] font-bold uppercase tracking-[0.12em]",
  },
  creative: {
    ...BASE,
    accent: "#7c3aed",
    headerVariant: "bar",
    headingVariant: "filled",
    nameClass: "text-[28px] font-extrabold",
    headingClass: "text-[11px] font-extrabold uppercase tracking-[0.18em]",
  },
  ats: {
    ...BASE,
    accent: "#111827",
    headerVariant: "plain",
    headingVariant: "underline",
    nameClass: "text-[24px] font-bold uppercase tracking-[0.06em]",
    headingClass: "text-[11px] font-bold uppercase tracking-[0.08em]",
  },
  corporate: {
    ...BASE,
    accent: "#1e40af",
    headerVariant: "boxed",
    headingVariant: "rule",
    nameClass: "text-[25px] font-bold",
    headingClass: "text-[10.5px] font-bold uppercase tracking-[0.2em]",
  },
  graduate: {
    ...BASE,
    accent: "#0d9488",
    headerVariant: "centered",
    headingVariant: "rule",
    nameClass: "text-[27px] font-extrabold",
    headingClass: "text-[10.5px] font-bold uppercase tracking-[0.2em]",
  },
  technical: {
    ...BASE,
    accent: "#0891b2",
    headerVariant: "sidebar-rule",
    headingVariant: "plain",
    nameClass: "text-[25px] font-bold font-mono tracking-tight",
    headingClass: "text-[10.5px] font-bold uppercase tracking-[0.16em] font-mono",
  },
  academic: {
    ...BASE,
    accent: "#374151",
    headerVariant: "centered",
    headingVariant: "underline",
    nameClass: "text-[24px] font-semibold tracking-[0.04em]",
    headingClass: "text-[10.5px] font-semibold uppercase tracking-[0.26em]",
    sectionSpacing: "mt-6",
  },
  elegant: {
    ...BASE,
    accent: "#78350f",
    headerVariant: "centered",
    headingVariant: "filled",
    nameClass: "text-[28px] font-semibold font-serif tracking-[0.02em]",
    headingClass: "text-[10.5px] font-semibold uppercase tracking-[0.24em] font-serif",
  },
};

function Section({
  title,
  style,
  children,
}: {
  title: string;
  style: TemplateStyle;
  children: React.ReactNode;
}) {
  return (
    <section className={style.sectionSpacing}>
      {style.headingVariant === "filled" ? (
        <h2
          className={cn(style.headingClass, "mb-3 inline-block rounded px-2 py-1 text-white")}
          style={{ backgroundColor: style.accent }}
        >
          {title}
        </h2>
      ) : (
        <>
          <h2
            className={cn(
              style.headingClass,
              "pb-1",
              style.headingVariant === "underline" && "border-b-2",
            )}
            style={{
              color: style.accent,
              ...(style.headingVariant === "underline" ? { borderColor: style.accent } : {}),
            }}
          >
            {title}
          </h2>
          {style.headingVariant === "rule" ? (
            <div
              className="mb-3 h-px w-full"
              style={{ backgroundColor: style.accent, opacity: 0.35 }}
              aria-hidden="true"
            />
          ) : (
            <div className="mb-3" aria-hidden="true" />
          )}
        </>
      )}
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function ResumePreview({
  resume,
  template,
  className,
}: {
  resume: ResumeContent;
  template: TemplateId;
  className?: string;
}) {
  const style = STYLES[template] ?? STYLES.modern;
  const p = resume.personal;
  const contacts = [p.email, p.phone, p.location, p.website, p.linkedin, p.github].filter(Boolean);
  const skillGroups = skillsByCategory(resume);
  const centered = style.headerVariant === "centered";

  return (
    <article
      className={cn(
        "mx-auto w-full max-w-[794px] bg-white text-[12px] leading-relaxed text-slate-800 shadow-soft print:shadow-none",
        style.bodyClass,
        className,
      )}
      aria-label="Resume preview"
    >
      {style.headerVariant === "band" ? (
        <header className="flex items-center gap-4 px-8 py-6 text-white" style={{ backgroundColor: style.accent }}>
          {p.photoUrl ? (
            <img
              src={p.photoUrl}
              alt={`${p.fullName || "Candidate"} profile`}
              className="h-16 w-16 shrink-0 rounded-full border-2 border-white/70 object-cover"
            />
          ) : null}
          <div className="min-w-0">
            <h1 className={style.nameClass}>{p.fullName || "Your name"}</h1>
            {p.headline ? <p className="mt-1 text-[13px] opacity-90">{p.headline}</p> : null}
            {contacts.length ? (
              <p className="mt-2 text-[10.5px] opacity-90">{contacts.join("  •  ")}</p>
            ) : null}
          </div>
        </header>
      ) : (
        <header
          className={cn(
            "gap-4 px-8 pt-8",
            centered ? "flex flex-col items-center text-center" : "flex items-center",
            style.headerVariant === "bar" && "border-l-8",
            style.headerVariant === "sidebar-rule" && "border-l-4",
          )}
          style={
            style.headerVariant === "bar" || style.headerVariant === "sidebar-rule"
              ? { borderColor: style.accent }
              : undefined
          }
        >
          {p.photoUrl ? (
            <img
              src={p.photoUrl}
              alt={`${p.fullName || "Candidate"} profile`}
              className="h-16 w-16 shrink-0 rounded-full object-cover"
            />
          ) : null}
          <div
            className={cn(
              "min-w-0",
              style.headerVariant === "boxed" && "w-full border p-4",
            )}
            style={style.headerVariant === "boxed" ? { borderColor: style.accent } : undefined}
          >
            <h1 className={style.nameClass} style={{ color: style.accent }}>
              {p.fullName || "Your name"}
            </h1>
            {p.headline ? <p className="mt-1 text-[13px] text-slate-600">{p.headline}</p> : null}
            {contacts.length ? (
              <p className="mt-2 text-[10.5px] text-slate-500">{contacts.join("  •  ")}</p>
            ) : null}
            {style.headerVariant === "rule" || style.headerVariant === "centered" ? (
              <div
                className="mt-3 h-0.5 w-full"
                style={{ backgroundColor: style.accent, opacity: 0.6 }}
                aria-hidden="true"
              />
            ) : null}
          </div>
        </header>
      )}


      <div className="px-8 pb-10 pt-2">
        {resume.summary ? (
          <Section title="Professional Summary" style={style}>
            <p>{resume.summary}</p>
          </Section>
        ) : null}

        {resume.experience.length ? (
          <Section title="Work Experience" style={style}>
            {resume.experience.map((job) => (
              <div key={job.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold">
                    {job.role || "Job title"}
                    {job.company ? ` — ${job.company}` : ""}
                  </p>
                  <p className="text-[10.5px] text-slate-500">
                    {dateRange(job.startDate, job.endDate, job.current)}
                  </p>
                </div>
                {(job.location || job.employmentType) && (
                  <p className="text-[10.5px] italic text-slate-500">
                    {[job.location, job.employmentType].filter(Boolean).join(" • ")}
                  </p>
                )}
                {job.bullets.filter(Boolean).length ? (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    {job.bullets.filter(Boolean).map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                ) : null}
                {job.achievements.filter(Boolean).length ? (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 font-medium">
                    {job.achievements.filter(Boolean).map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </Section>
        ) : null}

        {resume.education.length ? (
          <Section title="Education" style={style}>
            {resume.education.map((ed) => (
              <div key={ed.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold">
                    {ed.degree || "Degree"}
                    {ed.school ? ` — ${ed.school}` : ""}
                  </p>
                  <p className="text-[10.5px] text-slate-500">{dateRange(ed.startDate, ed.endDate)}</p>
                </div>
                {(ed.location || ed.grade) && (
                  <p className="text-[10.5px] italic text-slate-500">
                    {[ed.location, ed.grade].filter(Boolean).join(" • ")}
                  </p>
                )}
                {ed.details ? <p className="mt-1">{ed.details}</p> : null}
              </div>
            ))}
          </Section>
        ) : null}

        {skillGroups.length ? (
          <Section title="Skills" style={style}>
            {skillGroups.map((group) => (
              <p key={group.category}>
                <span className="font-semibold">{group.category}: </span>
                {group.items.map((i) => i.name).join(", ")}
              </p>
            ))}
          </Section>
        ) : null}

        {resume.projects.length ? (
          <Section title="Projects" style={style}>
            {resume.projects.map((pr) => (
              <div key={pr.id}>
                <p className="font-semibold">{pr.name || "Project"}</p>
                {pr.technologies ? (
                  <p className="text-[10.5px] italic text-slate-500">{pr.technologies}</p>
                ) : null}
                {pr.description ? <p>{pr.description}</p> : null}
                {(pr.link || pr.github) && (
                  <p className="text-[10.5px] text-slate-500">
                    {[pr.link, pr.github].filter(Boolean).join("  •  ")}
                  </p>
                )}
              </div>
            ))}
          </Section>
        ) : null}

        {resume.certifications.length ? (
          <Section title="Certifications" style={style}>
            <ul className="list-disc space-y-0.5 pl-4">
              {resume.certifications.map((c) => (
                <li key={c.id}>
                  {c.name}
                  {c.issuer ? ` — ${c.issuer}` : ""}
                  {c.year ? ` (${c.year})` : ""}
                  {c.credentialId ? ` • ID ${c.credentialId}` : ""}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        {resume.languages.length ? (
          <Section title="Languages" style={style}>
            <p>{resume.languages.map((l) => `${l.name}${l.level ? ` (${l.level})` : ""}`).join("  •  ")}</p>
          </Section>
        ) : null}

        {resume.awards.length ? (
          <Section title="Awards" style={style}>
            <ul className="list-disc space-y-0.5 pl-4">
              {resume.awards.map((a) => (
                <li key={a.id}>
                  {a.title}
                  {a.issuer ? ` — ${a.issuer}` : ""}
                  {a.year ? ` (${a.year})` : ""}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        {resume.interests.length ? (
          <Section title="Interests" style={style}>
            <p>{resume.interests.join("  •  ")}</p>
          </Section>
        ) : null}

        {resume.references.length ? (
          <Section title="References" style={style}>
            {resume.references.map((r) => (
              <p key={r.id}>
                {r.name}
                {r.relation ? ` — ${r.relation}` : ""}
                {r.contact ? `, ${r.contact}` : ""}
              </p>
            ))}
          </Section>
        ) : null}
      </div>
    </article>
  );
}
