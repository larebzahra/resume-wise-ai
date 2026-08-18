import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/layout/marketing-shell";

export const Route = createFileRoute("/terms-and-conditions")({
  component: TermsPage,
  head: () => ({
    meta: [
      { title: "Terms & Conditions — Resume Wise AI" },
      {
        name: "description",
        content:
          "The terms that govern your use of Resume Wise AI, including the free service, AI-generated content, user responsibilities, prohibited use and liability.",
      },
      { property: "og:title", content: "Terms & Conditions — Resume Wise AI" },
      { property: "og:description", content: "Terms governing use of Resume Wise AI." },
      { property: "og:url", content: "/terms-and-conditions" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/terms-and-conditions" }],
  }),
});

function TermsPage() {
  return (
    <LegalPage title="Terms & Conditions" updated="11 August 2026">
      <p>
        These terms apply to your use of Resume Wise AI, a website owned and operated by Lareb
        Zahra. They are written to be readable rather than technical, and they are not legal
        advice.
      </p>

      <h2>Acceptance of terms</h2>
      <p>
        By using this website or creating an account, you agree to these terms. If you do not
        agree with them, please do not use the service.
      </p>

      <h2>What Resume Wise AI provides</h2>
      <p>
        Resume Wise AI provides resume-related tools — a guided resume builder, templates, AI
        assisted review and export to PDF or DOCX — together with original articles and career
        resources.
      </p>

      <h2>Free service</h2>
      <p>
        The services currently offered on this website are provided free of charge. There are no
        paid plans, subscriptions or in-app purchases. If that ever changes, the change will be
        described clearly on the site before it takes effect.
      </p>

      <h2>AI-generated content</h2>
      <p>
        Resumes, suggestions, rewrites, scores and career guidance produced with AI are drafts and
        general information. They can contain errors or wording that does not fit your situation.
        You should review, edit and customise anything generated before using it. We do not
        guarantee employment, interviews, job offers, a particular salary, a specific applicant
        tracking system result or any application outcome.
      </p>

      <h2>Your responsibilities</h2>
      <ul>
        <li>Providing accurate information about your own education and work history.</li>
        <li>Reviewing every generated resume, bullet point and document before you send it.</li>
        <li>Making sure your applications are truthful and not misleading.</li>
        <li>Deciding how and where generated content is used.</li>
        <li>Keeping your account credentials secure.</li>
      </ul>

      <h2>Prohibited use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Use the service for any illegal purpose or to commit fraud.</li>
        <li>Attempt to gain unauthorised access to accounts, data or systems.</li>
        <li>Upload malware or attempt to disrupt, overload or damage the website.</li>
        <li>Send spam or use the service to harass others.</li>
        <li>Scrape or copy the site in a way that breaches these terms or applicable rules.</li>
        <li>Upload content you do not have the right to use.</li>
        <li>Abuse automated features in a way that degrades the service for other users.</li>
      </ul>

      <h2>Intellectual property</h2>
      <p>
        The Resume Wise AI name, branding, website design, code, templates and original articles
        belong to the website owner and may not be copied or republished without permission. The
        content you write and upload remains yours; you grant us only the limited permission
        needed to store and process it so the service can work for you.
      </p>

      <h2>Third-party services</h2>
      <p>
        The website relies on third-party providers for hosting, authentication, storage and AI
        processing. Their availability and behaviour are outside our control, and their own terms
        may apply to the parts of the service they provide.
      </p>

      <h2>Availability</h2>
      <p>
        We aim to keep the website available and working, but we do not promise uninterrupted
        access. Features may be changed, paused or removed, and maintenance or provider outages
        can cause downtime.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        The service is provided "as is". To the extent permitted by the law that applies to you,
        Resume Wise AI is not liable for indirect or consequential losses, or for losses arising
        from decisions you make based on generated content. Nothing in these terms limits rights
        that cannot legally be limited.
      </p>

      <h2>Account termination</h2>
      <p>
        You can delete your account at any time. We may suspend or remove accounts that breach
        these terms or put the service or its users at risk.
      </p>

      <h2>Changes</h2>
      <p>
        The service and these terms may change over time. Updates will be posted on this page with
        a new date at the top, and continued use after a change means you accept the updated
        terms.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms: <strong>resumewiseai.support@gmail.com</strong>.
      </p>
    </LegalPage>
  );
}
