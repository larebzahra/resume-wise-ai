import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

const GROUPS = [
  {
    title: "Product",
    links: [
      { label: "Resume Builder", to: "/resume-builder" },
      { label: "Resume Templates", to: "/resume-templates" },
      { label: "Resume Resources", to: "/resume-resources" },
      { label: "Articles", to: "/blog" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", to: "/about" },
      { label: "Contact Us", to: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", to: "/privacy-policy" },
      { label: "Terms & Conditions", to: "/terms-and-conditions" },
      { label: "Cookie Policy", to: "/cookie-policy" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="section-shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-gradient text-primary-foreground">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-extrabold">Resume Wise AI</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Resume Wise AI is a free platform for writing, checking and exporting
            ATS-friendly resumes, plus practical career and job-application resources.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            Owner: Lareb Zahra
            <br />
            <a className="hover:text-primary" href="mailto:resumewiseai.support@gmail.com">
              resumewiseai.support@gmail.com
            </a>
          </p>
        </div>

        {GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-sm font-semibold text-foreground">{group.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {group.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="section-shell flex flex-col gap-2 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Resume Wise AI. All rights reserved.</p>
          <p>Free AI-powered resume and career assistance for modern job seekers.</p>
        </div>
      </div>
    </footer>
  );
}
