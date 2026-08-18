import { createFileRoute, Link } from "@tanstack/react-router";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { SectionHeading } from "@/components/marketing/landing-sections";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/resume-resources")({
  component: ResourcesPage,
  head: () => ({
    meta: [
      { title: "Resume Resources — Guides, Templates & Checklists | Resume Wise AI" },
      {
        name: "description",
        content:
          "Practical resume resources from Resume Wise AI: ATS-friendly formatting rules, resume structure checklists, cover letter guidance and job-application tips.",
      },
      { property: "og:title", content: "Resume Resources — Resume Wise AI" },
      {
        property: "og:description",
        content: "Free guides, checklists and templates for writing an ATS-friendly resume.",
      },
      { property: "og:url", content: "/resume-resources" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/resume-resources" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "/" },
            {
              "@type": "ListItem",
              position: 2,
              name: "Resume Resources",
              item: "/resume-resources",
            },
          ],
        }),
      },
    ],
  }),
});

const CHECKLIST = [
  "Use a single-column layout with standard headings such as Experience, Education and Skills.",
  "Put your name, email, phone and location in plain text at the top, not in a header image.",
  "Write dates in a consistent format, for example Jan 2023 – Present.",
  "Start each bullet with an action verb and include a measurable outcome where you have one.",
  "Mirror the wording used in the job description when it genuinely matches your experience.",
  "Export as PDF or DOCX text — avoid tables, text boxes, icons and multi-column blocks.",
];

const HUBS = [
  {
    title: "Build a resume",
    body: "Use the guided builder with live preview, ATS checks and free PDF or DOCX export.",
    to: "/resume-builder" as const,
    cta: "Open the resume builder",
  },
  {
    title: "Resume templates",
    body: "Six single-column layouts designed to stay readable for applicant tracking systems.",
    to: "/templates" as const,
    cta: "Browse resume templates",
  },
  {
    title: "Articles",
    body: "Guides on resume writing, ATS optimisation, cover letters and using AI responsibly.",
    to: "/blog" as const,
    cta: "Read career articles",
  },
];

function ResourcesPage() {
  return (
    <MarketingShell>
      <nav aria-label="Breadcrumb" className="section-shell pt-6 text-sm text-muted-foreground">
        <ol className="flex gap-2">
          <li>
            <Link to="/" className="hover:text-primary">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-foreground">
            Resume Resources
          </li>
        </ol>
      </nav>

      <section className="py-12">
        <div className="section-shell max-w-3xl">
          <h1 className="text-3xl font-extrabold sm:text-4xl">Resume and career resources</h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            A practical starting point for writing a resume that reads well and survives
            automated screening. Everything here is free, written for Resume Wise AI, and kept
            deliberately concrete.
          </p>
        </div>
      </section>

      <section className="pb-16">
        <div className="section-shell grid gap-6 md:grid-cols-3">
          {HUBS.map((hub) => (
            <Card key={hub.title}>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold">{hub.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{hub.body}</p>
                <Link to={hub.to} className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
                  {hub.cta}
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-secondary/40 py-16">
        <div className="section-shell max-w-3xl">
          <SectionHeading
            align="left"
            eyebrow="Checklist"
            title="ATS-friendly resume checklist"
            body="Run through these before you submit an application. They address the formatting issues that most often cause parsing problems."
          />
          <ul className="mt-8 space-y-3 text-sm leading-relaxed text-muted-foreground">
            {CHECKLIST.map((item) => (
              <li key={item} className="rounded-xl border border-border bg-card p-4">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16">
        <div className="section-shell max-w-3xl space-y-5 text-sm leading-relaxed text-muted-foreground">
          <h2 className="text-xl font-bold text-foreground">Tailoring a resume to a job</h2>
          <p>
            Read the job description twice and note the responsibilities and tools it repeats.
            Those are the terms the employer indexes on. Where your experience genuinely matches,
            use the same wording in your bullets and skills section rather than a synonym.
          </p>
          <h2 className="text-xl font-bold text-foreground">Writing about experience</h2>
          <p>
            Describe outcomes, not duties. "Responsible for reporting" says little; "Rebuilt the
            weekly sales report in SQL, cutting preparation time from six hours to thirty minutes"
            shows scope, tools and impact. Two to five bullets per role is usually enough.
          </p>
          <h2 className="text-xl font-bold text-foreground">Using AI responsibly</h2>
          <p>
            AI can draft and tighten wording, but it does not know your history. Check every
            claim, keep dates and titles accurate, and never let generated text describe work you
            did not do. When you are ready, open the{" "}
            <Link to="/resume-builder" className="text-primary hover:underline">
              resume builder
            </Link>
            .
          </p>
        </div>
      </section>
    </MarketingShell>
  );
}
