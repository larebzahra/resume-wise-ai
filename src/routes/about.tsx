import { createFileRoute, Link } from "@tanstack/react-router";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { SectionHeading } from "@/components/marketing/landing-sections";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      { title: "About Resume Wise AI — Our Mission and Owner" },
      {
        name: "description",
        content:
          "Resume Wise AI is a free AI resume and career resource site owned by Lareb Zahra. Learn who we are, why the site exists and how we handle AI and privacy.",
      },
      { property: "og:title", content: "About Resume Wise AI" },
      {
        property: "og:description",
        content: "Who runs Resume Wise AI, why it exists and who it is built for.",
      },
      { property: "og:url", content: "/about" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "About Resume Wise AI",
          about: {
            "@type": "Organization",
            name: "Resume Wise AI",
            founder: { "@type": "Person", name: "Lareb Zahra" },
            email: "resumewiseai.support@gmail.com",
          },
        }),
      },
    ],
  }),
});

function AboutPage() {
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
            About Us
          </li>
        </ol>
      </nav>

      <section className="py-12">
        <div className="section-shell">
          <SectionHeading
            align="left"
            eyebrow="About us"
            title="Making resume writing clearer and more accessible"
            body="Resume Wise AI is a free website that helps job seekers write, structure and check professional resumes and career documents."
          />
        </div>
      </section>

      <section className="pb-16">
        <div className="section-shell grid gap-10 lg:grid-cols-3">
          <div className="space-y-5 text-sm leading-relaxed text-muted-foreground lg:col-span-2">
            <h2 className="text-xl font-bold text-foreground">Who we are</h2>
            <p>
              Resume Wise AI is an independent website created and operated by Lareb Zahra. It
              combines a practical resume builder with original written resources about resume
              writing, applicant tracking systems, cover letters and job applications.
            </p>

            <h2 className="text-xl font-bold text-foreground">Why this website exists</h2>
            <p>
              Many capable candidates struggle with resumes for reasons that have nothing to do
              with their ability: unclear structure, formatting that automated screening tools
              cannot read, or wording that hides real achievements. Professional resume help is
              often expensive, and free advice online is frequently vague or contradictory. This
              site exists to close that gap with tools and guidance that are free to use.
            </p>

            <h2 className="text-xl font-bold text-foreground">Our mission</h2>
            <p>
              Our mission is to make professional resume and career-document creation easier and
              more accessible — particularly for job seekers who need practical guidance, a clear
              structure to follow and modern career resources they can use straight away. We aim
              to explain, not just generate, so that every user understands why a change improves
              their resume.
            </p>

            <h2 className="text-xl font-bold text-foreground">Who it is for</h2>
            <p>
              Students and graduates writing a first resume, professionals changing roles or
              industries, people returning to work after a break, and anyone who wants a second
              opinion on how their resume reads.
            </p>

            <h2 className="text-xl font-bold text-foreground">What you can do here</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>Build a resume step by step with a live preview and several ATS-friendly templates.</li>
              <li>Check structure, wording and keyword coverage with AI-assisted analysis.</li>
              <li>Export a finished resume as a PDF or DOCX file.</li>
              <li>Read original articles and checklists about resumes, ATS and job applications.</li>
            </ul>

            <h2 className="text-xl font-bold text-foreground">Responsible use of AI</h2>
            <p>
              AI features on this site assist with drafting and reviewing text. They can be wrong,
              and they do not know your history. We ask every user to read, correct and take
              ownership of anything generated before using it in a real application. We do not
              promise interviews, job offers or a guaranteed result with any specific applicant
              tracking system.
            </p>

            <h2 className="text-xl font-bold text-foreground">Privacy and transparency</h2>
            <p>
              Your resumes and account data belong to you, and access is restricted to your own
              account. Our{" "}
              <Link to="/privacy-policy" className="text-primary hover:underline">
                Privacy Policy
              </Link>{" "}
              explains what is stored, which third-party services are involved and how to delete
              your data. If anything on this site is unclear or inaccurate, tell us and we will
              correct it.
            </p>
          </div>

          <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-base font-bold">Website information</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="font-semibold">Website</dt>
                <dd className="text-muted-foreground">Resume Wise AI</dd>
              </div>
              <div>
                <dt className="font-semibold">Owner</dt>
                <dd className="text-muted-foreground">Lareb Zahra</dd>
              </div>
              <div>
                <dt className="font-semibold">Contact</dt>
                <dd>
                  <a
                    className="break-all text-primary hover:underline"
                    href="mailto:resumewiseai.support@gmail.com"
                  >
                    resumewiseai.support@gmail.com
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Cost</dt>
                <dd className="text-muted-foreground">Free to use</dd>
              </div>
            </dl>
            <Link to="/contact" className="mt-6 inline-block text-sm font-medium text-primary hover:underline">
              Contact Resume Wise AI
            </Link>
          </aside>
        </div>
      </section>
    </MarketingShell>
  );
}
