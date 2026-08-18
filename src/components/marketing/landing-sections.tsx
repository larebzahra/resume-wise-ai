import { Link } from "@tanstack/react-router";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  FileDown,
  FileSearch,
  Gauge,
  LayoutTemplate,
  ShieldCheck,
  Sparkles,
  Target,
  Wand2,
} from "lucide-react";
import heroImage from "@/assets/hero-dashboard.jpg";
import { RESUME_TEMPLATES } from "@/lib/resume";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-hero-gradient">
      <div className="section-shell grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <div className="animate-rise">
          <Badge variant="secondary" className="gap-1.5 rounded-full px-3 py-1.5 text-xs">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            AI resume builder + ATS checker
          </Badge>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-6xl">
            Write a resume that gets
            <span className="text-gradient-primary"> past the robots</span> and
            impresses humans
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Build a polished resume in minutes, score it against real ATS rules, fix
            grammar and weak bullets with AI, then export a pixel-perfect PDF or DOCX.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild className="h-12 px-6 text-base shadow-glow">
              <Link to="/auth" search={{ mode: "signup" }}>
                Build my resume free
                <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="h-12 px-6 text-base">
              <Link to="/" hash="ats-checker">
                Check my ATS score
              </Link>
            </Button>
          </div>
          <ul className="mt-10 grid max-w-lg gap-3 sm:grid-cols-3">
            {[
              "Free to use",
              "Six ATS-friendly templates",
              "PDF & DOCX export",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>

        </div>

        <div className="relative animate-rise">
          <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-primary/10 blur-3xl" />
          <img
            src={heroImage}
            alt="Resume Wise AI dashboard showing a resume preview alongside an ATS score of 92 and keyword suggestions"
            width={1400}
            height={1000}
            fetchPriority="high"
            className="w-full rounded-2xl border border-border shadow-card"
          />
        </div>
      </div>
    </section>
  );
}

export function TrustBar() {
  const links = [
    { to: "/resume-builder", label: "Resume builder" },
    { to: "/templates", label: "Resume templates" },
    { to: "/resume-resources", label: "Resume resources" },
    { to: "/blog", label: "Career articles" },
  ] as const;
  return (
    <section aria-label="Explore Resume Wise AI" className="border-y border-border bg-background">
      <nav className="section-shell flex flex-wrap items-center justify-center gap-x-8 gap-y-3 py-6 text-sm font-medium">
        {links.map((link) => (
          <Link key={link.to} to={link.to} className="text-muted-foreground hover:text-primary">
            {link.label}
          </Link>
        ))}
      </nav>
    </section>
  );
}


const FEATURES = [
  {
    icon: Wand2,
    title: "AI Resume Builder",
    body: "Guided sections for experience, education, skills and projects with AI drafting and auto-save on every keystroke.",
  },
  {
    icon: Gauge,
    title: "ATS Compatibility Score",
    body: "See exactly how parsers read your file, with a 0–100 score and a fix list ordered by impact.",
  },
  {
    icon: FileSearch,
    title: "Resume Analyzer",
    body: "Upload a PDF or DOCX and get grammar, formatting and keyword feedback in seconds.",
  },
  {
    icon: Target,
    title: "Missing Skill Detection",
    body: "Compare against your target role and surface the skills recruiters expect to see.",
  },
  {
    icon: LayoutTemplate,
    title: "Professional Templates",
    body: "Six recruiter-tested layouts. Switch template any time without retyping a word.",
  },
  {
    icon: FileDown,
    title: "PDF & DOCX Export",
    body: "Formatting-preserving exports that stay readable to both humans and parsers.",
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 py-20">
      <div className="section-shell">
        <SectionHeading
          eyebrow="Everything you need"
          title="One workspace for writing, scoring and shipping your resume"
          body="Stop juggling documents, grammar tools and keyword spreadsheets. Resume Wise AI handles the whole loop."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <Card key={feature.title} className="border-border/80 transition-shadow hover:shadow-card">
              <CardContent className="p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                  <feature.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  body,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  body?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">{title}</h2>
      {body ? <p className="mt-4 text-base leading-relaxed text-muted-foreground">{body}</p> : null}
    </div>
  );
}

export function AtsChecker() {
  const checks = [
    "Parseable single-column structure",
    "Standard section headings",
    "Role-specific keyword coverage",
    "Quantified achievement bullets",
    "Clean date and contact formatting",
    "No images, tables or text boxes",
  ];
  return (
    <section id="ats-checker" className="scroll-mt-20 bg-secondary/40 py-20">
      <div className="section-shell grid items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading
            align="left"
            eyebrow="ATS Resume Checker"
            title="Know your score before a recruiter ever sees it"
            body="We run your resume through the same structural checks used by applicant tracking systems and return a prioritised fix list."
          />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {checks.map((check) => (
              <li key={check} className="flex items-start gap-2.5 text-sm text-foreground">
                <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-success" aria-hidden="true" />
                {check}
              </li>
            ))}
          </ul>
          <Button className="mt-8" asChild>
            <Link to="/auth" search={{ mode: "signup" }}>
              Run a free ATS check
            </Link>
          </Button>
        </div>
        <Card className="shadow-card">
          <CardContent className="p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overall resume score</p>
                <p className="font-display text-5xl font-extrabold text-primary">92</p>
              </div>
              <Badge className="bg-success text-success-foreground">Interview ready</Badge>
            </div>
            <div className="mt-8 space-y-5">
              {[
                { label: "ATS compatibility", value: 94 },
                { label: "Grammar & clarity", value: 88 },
                { label: "Formatting", value: 91 },
                { label: "Keyword coverage", value: 84 },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{row.label}</span>
                    <span className="text-muted-foreground">{row.value}/100</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary-gradient"
                      style={{ width: `${row.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

export function Analyzer() {
  const steps = [
    {
      icon: FileSearch,
      title: "Upload or build",
      body: "Drop in a PDF or DOCX, or start from a blank guided template.",
    },
    {
      icon: BrainCircuit,
      title: "AI reads every line",
      body: "Grammar, tone, structure, keyword gaps and weak bullets are flagged instantly.",
    },
    {
      icon: BarChart3,
      title: "Fix, score, export",
      body: "Apply suggestions, watch your score climb, then export PDF or DOCX.",
    },
  ];
  return (
    <section id="analyzer" className="scroll-mt-20 py-20">
      <div className="section-shell">
        <SectionHeading
          eyebrow="AI Resume Analyzer"
          title="From rough draft to recruiter-ready in three steps"
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="relative rounded-2xl border border-border bg-card p-6 shadow-soft">
              <span className="font-display text-sm font-bold text-primary">
                Step {index + 1}
              </span>
              <span className="mt-4 grid h-11 w-11 place-items-center rounded-xl bg-primary-gradient text-primary-foreground">
                <step.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Templates() {
  return (
    <section id="templates" className="scroll-mt-20 bg-secondary/40 py-20">
      <div className="section-shell">
        <SectionHeading
          eyebrow="Resume Templates"
          title="Six layouts, all ATS-safe"
          body="Every template exports cleanly to PDF and DOCX and keeps a machine-readable structure underneath."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {RESUME_TEMPLATES.map((template) => (
            <Card key={template.id} className="overflow-hidden transition-shadow hover:shadow-card">
              <div className="aspect-4/3 border-b border-border bg-background p-5">
                <div className="h-full rounded-lg border border-border/70 p-3">
                  <div className="h-3 w-1/2 rounded bg-primary/80" />
                  <div className="mt-2 h-2 w-1/3 rounded bg-muted" />
                  <div className="mt-4 space-y-1.5">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-1.5 rounded bg-muted"
                        style={{ width: `${95 - i * 7}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <CardContent className="p-5">
                <h3 className="text-base font-bold">{template.name}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{template.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export const FAQS = [
  {
    q: "Is Resume Wise AI free?",
    a: "Yes. The resume builder, ATS checks, AI analysis and PDF or DOCX export are free to use. There are no paid plans and no payment details are required.",
  },
  {
    q: "How accurate is the ATS score?",
    a: "The score models the structural and keyword checks that mainstream applicant tracking systems perform: parseable layout, standard headings, contact formatting, keyword coverage and quantified achievements. It is a strong proxy, not a guarantee of any specific vendor's output.",
  },
  {
    q: "Can I upload an existing resume?",
    a: "Yes. Upload a PDF, DOCX or TXT file and we extract the text, store it in your upload history and analyze it immediately.",
  },
  {
    q: "Do exports keep my formatting?",
    a: "Both PDF and DOCX exports are generated from your structured content using the template you selected, so spacing, headings and bullets stay consistent.",
  },
  {
    q: "Who can see my resume data?",
    a: "Only you. Every resume, upload and analysis is protected by row-level security tied to your account, and you can delete your data at any time from Account Settings.",
  },
  {
    q: "Which roles does the analyzer support?",
    a: "Any role. You set a target job title and the AI tailors keyword and missing-skill feedback to it.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 py-20">
      <div className="section-shell max-w-3xl">
        <SectionHeading eyebrow="FAQ" title="Questions, answered" />
        <Accordion type="single" collapsible className="mt-10">
          {FAQS.map((item) => (
            <AccordionItem key={item.q} value={item.q}>
              <AccordionTrigger className="text-left text-base font-semibold">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export function ContactCta() {
  return (
    <section id="contact" className="scroll-mt-20 pb-24">
      <div className="section-shell">
        <div className="overflow-hidden rounded-3xl border border-border bg-hero-gradient p-8 shadow-card sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="text-3xl font-extrabold sm:text-4xl">
                Ready to see your resume score?
              </h2>
              <p className="mt-4 max-w-xl text-base text-muted-foreground">
                Create a free account, upload or build your resume, and get an actionable
                report in minutes. Questions first? Email us and we will get back to you.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" asChild className="h-12 px-6">
                  <Link to="/auth" search={{ mode: "signup" }}>
                    Get started free
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="h-12 px-6">
                  <Link to="/contact">Contact us</Link>
                </Button>
              </div>
            </div>
            <ul className="space-y-4">
              {[
                { icon: ShieldCheck, text: "Private by default, row-level secured" },
                { icon: FileDown, text: "PDF and DOCX export included" },
                { icon: Sparkles, text: "Free to use, no payment required" },
              ].map((item) => (
                <li key={item.text} className="flex items-center gap-3 rounded-xl bg-card/70 p-4">
                  <item.icon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="text-sm font-medium">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
