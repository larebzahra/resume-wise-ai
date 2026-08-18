import { createFileRoute, Link } from "@tanstack/react-router";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { SectionHeading } from "@/components/marketing/landing-sections";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/resume-builder")({
  component: ResumeBuilderPage,
  head: () => ({
    meta: [
      { title: "Free AI Resume Builder — Resume Wise AI" },
      {
        name: "description",
        content:
          "Build an ATS-friendly resume step by step with Resume Wise AI. Guided sections, six templates, live preview, AI suggestions and free PDF or DOCX export.",
      },
      { property: "og:title", content: "Free AI Resume Builder — Resume Wise AI" },
      {
        property: "og:description",
        content:
          "A guided, free resume builder with live preview, ATS checks and PDF or DOCX export.",
      },
      { property: "og:url", content: "/resume-builder" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/resume-builder" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "/" },
            { "@type": "ListItem", position: 2, name: "Resume Builder", item: "/resume-builder" },
          ],
        }),
      },
    ],
  }),
});

const STEPS = [
  {
    title: "1. Add your details",
    body: "Work through guided sections for contact details, summary, experience, education, skills, projects, certifications and more. Entries can be added, reordered or removed at any time.",
  },
  {
    title: "2. Choose a template",
    body: "Switch between six single-column, ATS-friendly templates without retyping anything. The live preview updates as you type and your work is saved automatically.",
  },
  {
    title: "3. Check and export",
    body: "Run an ATS and writing check, review the suggestions, apply the ones that fit, then export a clean PDF or DOCX file.",
  },
];

function ResumeBuilderPage() {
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
            Resume Builder
          </li>
        </ol>
      </nav>

      <section className="py-12">
        <div className="section-shell">
          <h1 className="max-w-3xl text-3xl font-extrabold sm:text-4xl">
            A free AI resume builder for job seekers
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Resume Wise AI helps you write a clear, well-structured resume that both hiring
            managers and applicant tracking systems can read. Everything on this site is free
            to use — there are no plans, credits or payment details.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild className="h-12 px-6">
              <Link to="/auth" search={{ mode: "signup" }}>
                Start building your resume
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="h-12 px-6">
              <Link to="/templates">Browse resume templates</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="bg-secondary/40 py-16">
        <div className="section-shell">
          <SectionHeading
            eyebrow="How it works"
            title="Three steps from blank page to finished resume"
          />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <Card key={step.title}>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold">{step.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="section-shell max-w-3xl space-y-5 text-sm leading-relaxed text-muted-foreground">
          <h2 className="text-xl font-bold text-foreground">What the builder includes</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Guided multi-step editor with progress tracking and required-field validation.</li>
            <li>Live preview that updates instantly while you type.</li>
            <li>Six ATS-friendly templates you can switch between at any time.</li>
            <li>AI assistance for summaries, experience bullets and keyword coverage.</li>
            <li>Automatic saving, version history and PDF or DOCX export.</li>
          </ul>
          <h2 className="text-xl font-bold text-foreground">Review everything before you apply</h2>
          <p>
            AI suggestions are a starting point, not a finished application. Always read the
            generated wording, correct anything inaccurate and make sure your resume reflects
            your real experience. Our{" "}
            <Link to="/blog" className="text-primary hover:underline">
              career articles
            </Link>{" "}
            and{" "}
            <Link to="/resume-resources" className="text-primary hover:underline">
              resume resources
            </Link>{" "}
            explain how to do this well.
          </p>
        </div>
      </section>
    </MarketingShell>
  );
}
