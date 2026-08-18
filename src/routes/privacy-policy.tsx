import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/layout/marketing-shell";

export const Route = createFileRoute("/privacy-policy")({
  component: PrivacyPolicy,
  head: () => ({
    meta: [
      { title: "Privacy Policy — Resume Wise AI" },
      {
        name: "description",
        content:
          "How Resume Wise AI collects, uses, stores and deletes account information, resume content and technical data, and which third-party services are involved.",
      },
      { property: "og:title", content: "Privacy Policy — Resume Wise AI" },
      { property: "og:description", content: "What we collect, why, and how to delete it." },
      { property: "og:url", content: "/privacy-policy" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/privacy-policy" }],
  }),
});

function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy" updated="11 August 2026">
      <p>
        This policy explains what information Resume Wise AI collects, why it is collected and
        what control you have over it. It is written in plain language and describes how this
        website actually works. It is not legal advice.
      </p>

      <h2>Who is responsible</h2>
      <p>
        Resume Wise AI is owned and operated by Lareb Zahra. Questions about this policy can be
        sent to <strong>resumewiseai.support@gmail.com</strong>.
      </p>

      <h2>Information you provide</h2>
      <ul>
        <li>
          <strong>Account information:</strong> your email address and, if you sign in with
          Google, the name and profile image your Google account shares.
        </li>
        <li>
          <strong>Resume and CV content:</strong> everything you type into the resume builder, any
          resume file you upload, the text extracted from those files, and the analyses generated
          from that content.
        </li>
        <li>
          <strong>Messages:</strong> anything you send us by email, including the address you send
          it from.
        </li>
      </ul>

      <h2>Information collected automatically</h2>
      <p>
        Our hosting and backend providers keep standard technical logs, which can include your IP
        address, browser and device type, requested pages and timestamps. These logs are used for
        security, debugging and keeping the service running.
      </p>

      <h2>Cookies and browser storage</h2>
      <p>
        Cookies are small pieces of data a website stores in your browser. Resume Wise AI uses
        browser storage and cookies that are strictly necessary to keep you signed in and to
        remember basic preferences. We do not currently run advertising cookies. If analytics or
        advertising are added in future, this page will be updated before they are enabled.
      </p>

      <h2>AI processing</h2>
      <p>
        When you ask for an analysis, rewrite or suggestion, the relevant text from your resume is
        sent to an external AI provider so the result can be generated, and the result is returned
        to you. Do not include information you are not comfortable sending to a third-party AI
        service. We do not sell your content and we do not use it for advertising.
      </p>

      <h2>Third-party services</h2>
      <p>Resume Wise AI depends on the following types of service providers:</p>
      <ul>
        <li>A cloud backend provider for authentication, database storage and file storage.</li>
        <li>Google, if you choose to sign in with a Google account.</li>
        <li>An AI provider that processes resume text to generate analyses and suggestions.</li>
        <li>A hosting provider that serves the website and keeps technical logs.</li>
      </ul>
      <p>
        These providers process data on our behalf under their own terms and privacy policies.
      </p>

      <h2>How your data is protected</h2>
      <p>
        Resumes, uploads and analyses are stored with access rules tied to your account, and
        uploaded files are kept in a private storage area scoped to your user folder. Data is
        transmitted over HTTPS. No online service can promise absolute security, and we do not
        claim to.
      </p>

      <h2>Data retention</h2>
      <p>
        Your resumes, uploads and analyses are kept until you delete them or delete your account.
        Deleting an item removes it from your library; deleting your account removes the
        associated records. Technical logs held by our providers are retained for a limited period
        under their standard retention settings. Email correspondence is kept while it is needed
        to handle your request.
      </p>

      <h2>Your rights</h2>
      <p>Depending on where you live, you may have the right to:</p>
      <ul>
        <li>Access the personal information we hold about you.</li>
        <li>Correct inaccurate information from your account settings.</li>
        <li>Delete individual resumes, uploads and analyses, or your whole account.</li>
        <li>Export the resumes you have created as PDF or DOCX files.</li>
        <li>Object to or restrict certain processing, where applicable law provides for it.</li>
      </ul>
      <p>
        You can exercise most of these directly in the app, or email us and we will help.
      </p>

      <h2>Children's privacy</h2>
      <p>
        Resume Wise AI is intended for adults and older teenagers entering the job market. It is
        not directed at children under 13, and we do not knowingly collect their information. If
        you believe a child has created an account, contact us and we will remove it.
      </p>

      <h2>International use</h2>
      <p>
        The service can be used from anywhere, and our providers may process data in countries
        other than your own.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We will update this page whenever our practices change, and the date at the top will
        change with it. Significant changes will be described on the page itself.
      </p>

      <h2>Contact</h2>
      <p>
        Privacy questions or deletion requests: <strong>resumewiseai.support@gmail.com</strong>.
      </p>
    </LegalPage>
  );
}
