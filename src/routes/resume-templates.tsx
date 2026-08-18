import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Download, Eye, FileText, Loader2 } from "lucide-react";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { SectionHeading } from "@/components/marketing/landing-sections";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ResumePreview } from "@/components/resume/resume-preview";
import { PENDING_TEMPLATE_KEY, RESUME_TEMPLATES, type TemplateId } from "@/lib/resume";
import { sampleResume } from "@/lib/sample-resume";
import { exportResumeToDocx, exportResumeToPdf } from "@/lib/resume-export";
import { useSession } from "@/hooks/use-session";

export const Route = createFileRoute("/resume-templates")({
  component: ResumeTemplatesPage,
  head: () => ({
    meta: [
      { title: "Free Resume Templates (ATS-Friendly) — Resume Wise AI" },
      {
        name: "description",
        content:
          "Twelve free, ATS-friendly resume templates you can preview, customize in the builder and download as PDF or DOCX. No payment, no watermark.",
      },
      { property: "og:title", content: "Free ATS-Friendly Resume Templates — Resume Wise AI" },
      {
        property: "og:description",
        content:
          "Choose a professional, ATS-friendly resume template and customize it for your next job application. Completely free.",
      },
      { property: "og:url", content: "/resume-templates" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/resume-templates" }],
  }),
});

function ResumeTemplatesPage() {
  const navigate = useNavigate();
  const { session } = useSession();
  const resume = useMemo(() => sampleResume(), []);
  const [previewId, setPreviewId] = useState<TemplateId | null>(null);
  const [busy, setBusy] = useState<TemplateId | null>(null);

  const preview = RESUME_TEMPLATES.find((t) => t.id === previewId) ?? null;

  const useTemplate = (id: TemplateId) => {
    setBusy(id);
    try {
      window.localStorage.setItem(PENDING_TEMPLATE_KEY, id);
    } catch {
      /* storage unavailable — the dashboard still works without a preselection */
    }
    if (session) navigate({ to: "/dashboard" });
    else navigate({ to: "/auth", search: { mode: "signup" } });
  };

  const downloadDocx = async (id: TemplateId, name: string) => {
    setBusy(id);
    try {
      await exportResumeToDocx(resume, `${name} sample resume`);
    } finally {
      setBusy(null);
    }
  };

  return (
    <MarketingShell>
      <section className="bg-hero-gradient py-16">
        <div className="section-shell">
          <SectionHeading
            eyebrow="Templates"
            title="Free Resume Templates"
            body="Choose a professional, ATS-friendly resume template and customize it for your next job application."
          />
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
            {[
              "100% free — no payment or subscription",
              "12 distinct layouts",
              "PDF & DOCX export",
              "No watermarks",
            ].map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-muted-foreground"
              >
                <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {chip}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="section-shell grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {RESUME_TEMPLATES.map((template) => (
            <Card key={template.id} className="flex flex-col overflow-hidden shadow-soft">
              <div className="relative h-[300px] overflow-hidden border-b border-border bg-secondary/40">
                <div className="pointer-events-none absolute left-1/2 top-6 w-[794px] origin-top -translate-x-1/2 scale-[0.42]">
                  <ResumePreview resume={resume} template={template.id} />
                </div>
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card to-transparent" />
              </div>
              <CardContent className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-bold">{template.name}</h2>
                  {template.atsSafe ? <Badge variant="secondary">ATS-safe</Badge> : null}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{template.description}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Best for:</span> {template.bestFor}
                </p>

                <div className="mt-5 flex flex-col gap-2">
                  <Button onClick={() => useTemplate(template.id)} disabled={busy === template.id}>
                    {busy === template.id ? (
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <FileText className="mr-1.5 h-4 w-4" aria-hidden="true" />
                    )}
                    Use this template
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" onClick={() => setPreviewId(template.id)}>
                      <Eye className="mr-1.5 h-4 w-4" aria-hidden="true" /> Preview
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() =>
                        exportResumeToPdf(resume, template.id, `${template.name} sample resume`)
                      }
                    >
                      <Download className="mr-1.5 h-4 w-4" aria-hidden="true" /> PDF
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Dialog open={preview !== null} onOpenChange={(open) => !open && setPreviewId(null)}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          {preview ? (
            <>
              <DialogHeader>
                <DialogTitle>{preview.name}</DialogTitle>
                <DialogDescription>
                  {preview.description} Sample content shown — your details replace it in the builder.
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => useTemplate(preview.id)}>Use this template</Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    exportResumeToPdf(resume, preview.id, `${preview.name} sample resume`)
                  }
                >
                  <Download className="mr-1.5 h-4 w-4" aria-hidden="true" /> Sample PDF
                </Button>
                <Button
                  variant="outline"
                  onClick={() => void downloadDocx(preview.id, preview.name)}
                >
                  <Download className="mr-1.5 h-4 w-4" aria-hidden="true" /> Sample DOCX
                </Button>
              </div>
              <div className="overflow-x-auto rounded-lg bg-secondary/40 p-4">
                <ResumePreview resume={resume} template={preview.id} />
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </MarketingShell>
  );
}
