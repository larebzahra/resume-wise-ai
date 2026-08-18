import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/layout/marketing-shell";

export const Route = createFileRoute("/cookie-policy")({
  component: CookiePolicy,
  head: () => ({
    meta: [
      { title: "Cookie Policy — Resume Wise AI" },
      {
        name: "description",
        content:
          "Which cookies Resume Wise AI uses for authentication, analytics and advertising, and how to control them.",
      },
      { property: "og:title", content: "Cookie Policy — Resume Wise AI" },
      { property: "og:description", content: "How we use cookies and how to control them." },
      { property: "og:url", content: "/cookie-policy" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/cookie-policy" }],
  }),
});

function CookiePolicy() {
  return (
    <LegalPage title="Cookie Policy" updated="11 August 2026">
      <p>
        Cookies and similar browser storage keep you signed in, remember your preferences and
        help us understand how the site is used.
      </p>
      <h2>Strictly necessary</h2>
      <p>
        Authentication tokens are stored in your browser so you stay signed in between visits.
        The service cannot work without these.
      </p>
      <h2>Analytics and advertising</h2>
      <p>
        Resume Wise AI does not currently run analytics or advertising cookies. If either is
        added in future, this page will be updated to name the provider and explain your choices
        before those cookies are set.
      </p>
      <h2>Managing cookies</h2>
      <p>
        Every major browser lets you block or delete cookies from its settings menu. Blocking
        strictly necessary cookies will sign you out and prevent the dashboard from loading.
      </p>
      <h2>Contact</h2>
      <p>
        Cookie questions: <strong>resumewiseai.support@gmail.com</strong>.
      </p>
    </LegalPage>
  );
}
