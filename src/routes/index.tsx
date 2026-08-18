import { createFileRoute } from "@tanstack/react-router";
import { MarketingShell } from "@/components/layout/marketing-shell";
import {
  Analyzer,
  AtsChecker,
  ContactCta,
  FAQS,
  Faq,
  Features,
  Hero,
  Templates,
  TrustBar,
} from "@/components/marketing/landing-sections";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Resume Wise AI | Free AI Resume & Career Tools" },
      {
        name: "description",
        content:
          "Create and improve professional resumes with Resume Wise AI. Free resume tools, ATS-friendly guidance, career resources and practical job-search advice.",
      },
      { property: "og:title", content: "Resume Wise AI — AI Resume Builder & ATS Checker" },
      {
        property: "og:description",
        content:
          "Write, score and export a recruiter-ready resume in minutes with AI-powered analysis.",
      },
      { property: "og:url", content: "/" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Resume Wise AI",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }),
      },
    ],
  }),
});

function Index() {
  return (
    <MarketingShell>
      <Hero />
      <TrustBar />
      <Features />
      <AtsChecker />
      <Analyzer />
      <Templates />
      <Faq />
      <ContactCta />
    </MarketingShell>
  );
}
