import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, MessagesSquare, ShieldQuestion } from "lucide-react";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { Card, CardContent } from "@/components/ui/card";

const SUPPORT_EMAIL = "resumewiseai.support@gmail.com";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
  head: () => ({
    meta: [
      { title: "Contact Resume Wise AI — Support and Feedback" },
      {
        name: "description",
        content:
          "Contact Resume Wise AI by email for website questions, technical issues, feedback, content corrections or privacy requests.",
      },
      { property: "og:title", content: "Contact Resume Wise AI" },
      { property: "og:description", content: "Email Resume Wise AI for support, feedback or privacy questions." },
      { property: "og:url", content: "/contact" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact Resume Wise AI",
          mainEntity: {
            "@type": "Organization",
            name: "Resume Wise AI",
            email: SUPPORT_EMAIL,
          },
        }),
      },
    ],
  }),
});

const REASONS = [
  "Questions about how the website or resume builder works",
  "Technical issues, bugs or problems with an export",
  "Feedback and suggestions for new resources",
  "Corrections to an article or any other content",
  "Privacy questions, data access or deletion requests",
  "General support",
];

function ContactPage() {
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
            Contact Us
          </li>
        </ol>
      </nav>

      <section className="section-shell grid gap-10 py-12 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">Contact Resume Wise AI</h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Resume Wise AI is run by Lareb Zahra. Email is the fastest and only way to reach us —
            we read every message and reply as soon as we can. We do not operate a phone line or
            a physical office.
          </p>

          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="mt-8 flex items-center gap-3 rounded-2xl border border-primary bg-card p-5 shadow-soft transition-colors hover:bg-secondary/50"
          >
            <Mail className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold">Email us</span>
              <span className="block break-all text-sm text-primary">{SUPPORT_EMAIL}</span>
            </span>
          </a>

          <p className="mt-4 text-xs text-muted-foreground">
            Please include the page you were on and, where relevant, a short description of what
            you expected to happen. Do not send passwords or sensitive personal documents by
            email.
          </p>
        </div>

        <Card className="h-fit shadow-card">
          <CardContent className="p-7">
            <h2 className="text-lg font-bold">What you can contact us about</h2>
            <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
              {REASONS.map((reason) => (
                <li key={reason} className="flex items-start gap-2.5">
                  <MessagesSquare className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {reason}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-secondary/60 p-4 text-sm text-muted-foreground">
              <ShieldQuestion className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                For data access or deletion requests, see our{" "}
                <Link to="/privacy-policy" className="text-primary hover:underline">
                  Privacy Policy
                </Link>{" "}
                first — many requests can be completed from your account settings.
              </span>
            </div>
          </CardContent>
        </Card>
      </section>
    </MarketingShell>
  );
}
