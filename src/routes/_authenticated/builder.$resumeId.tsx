import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CloudOff,
  Download,
  Loader2,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ResumePreview } from "@/components/resume/resume-preview";
import {
  CertificationsStep,
  EducationStep,
  ExperienceStep,
  ExtrasStep,
  LanguagesStep,
  PersonalStep,
  ProjectsStep,
  SkillsStep,
  SummaryStep,
  type StepProps,
} from "@/components/builder/steps";
import { getResume, updateResume } from "@/lib/resumes.functions";
import {
  RESUME_TEMPLATES,
  emptyResume,
  isTemplateId,
  type ResumeContent,
  type TemplateId,
} from "@/lib/resume";
import {
  resumeCompletion,
  validateEducation,
  validateExperience,
  validatePersonal,
  validateSummary,
  type FieldErrors,
} from "@/lib/resume-validation";
import { exportResumeToDocx, exportResumeToPdf } from "@/lib/resume-export";

export const Route = createFileRoute("/_authenticated/builder/$resumeId")({
  component: BuilderPage,
  head: () => ({
    meta: [
      { title: "Resume builder — Resume Wise AI" },
      {
        name: "description",
        content:
          "Edit your resume step by step with live preview, ATS-friendly templates and automatic saving.",
      },
      { property: "og:title", content: "Resume builder — Resume Wise AI" },
      { property: "og:description", content: "Step-by-step resume editing with live preview." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
});

type SaveState = "idle" | "saving" | "saved" | "error";

const STEPS: Array<{ id: string; label: string; Component: (props: StepProps) => ReactNode }> = [
  { id: "personal", label: "Personal", Component: PersonalStep },
  { id: "summary", label: "Summary", Component: SummaryStep },
  { id: "experience", label: "Experience", Component: ExperienceStep },
  { id: "education", label: "Education", Component: EducationStep },
  { id: "skills", label: "Skills", Component: SkillsStep },
  { id: "projects", label: "Projects", Component: ProjectsStep },
  { id: "certifications", label: "Certifications", Component: CertificationsStep },
  { id: "languages", label: "Languages", Component: LanguagesStep },
  { id: "extras", label: "Extras", Component: ExtrasStep },
];

function BuilderPage() {
  const { resumeId } = Route.useParams();
  const navigate = useNavigate();
  const fetchResume = useServerFn(getResume);
  const save = useServerFn(updateResume);

  const [resume, setResume] = useState<ResumeContent>(() => emptyResume());
  const [title, setTitle] = useState("Untitled resume");
  const [template, setTemplate] = useState<TemplateId>("modern");
  const [stepIndex, setStepIndex] = useState(0);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [showErrors, setShowErrors] = useState(false);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const loadedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<{ content?: ResumeContent; title?: string; template?: TemplateId } | null>(
    null,
  );

  const query = useQuery({
    queryKey: ["resume", resumeId],
    queryFn: () => fetchResume({ data: { id: resumeId } }),
  });

  useEffect(() => {
    if (!query.data || loadedRef.current) return;
    loadedRef.current = true;
    setResume(query.data.content);
    setTitle(query.data.title);
    setTemplate(isTemplateId(query.data.template) ? query.data.template : "modern");
  }, [query.data]);

  const persist = useCallback(
    async (payload: { content?: ResumeContent; title?: string; template?: TemplateId }) => {
      setSaveState("saving");
      try {
        await save({ data: { id: resumeId, ...payload } });
        setSaveState("saved");
      } catch (error) {
        setSaveState("error");
        toast.error(error instanceof Error ? error.message : "Save failed.");
      }
    },
    [resumeId, save],
  );

  /** Immediately write any debounced changes (step change, tab hidden, unmount). */
  const flush = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const payload = pendingRef.current;
    if (!payload) return;
    pendingRef.current = null;
    void persist(payload);
  }, [persist]);

  const scheduleSave = useCallback(
    (payload: { content?: ResumeContent; title?: string; template?: TemplateId }) => {
      pendingRef.current = { ...(pendingRef.current ?? {}), ...payload };
      if (timerRef.current) clearTimeout(timerRef.current);
      setSaveState("saving");
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        const next = pendingRef.current;
        pendingRef.current = null;
        if (next) void persist(next);
      }, 900);
    },
    [persist],
  );

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("beforeunload", flush);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("beforeunload", flush);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
      flush();
    };
  }, [flush]);

  const update = useCallback(
    (updater: (current: ResumeContent) => ResumeContent) => {
      setResume((current) => {
        const next = updater(current);
        scheduleSave({ content: next });
        return next;
      });
    },
    [scheduleSave],
  );

  const goToStep = useCallback(
    (index: number) => {
      flush();
      setShowErrors(false);
      setStepIndex(index);
    },
    [flush],
  );


  const errors: FieldErrors = useMemo(() => {
    if (!showErrors) return {};
    const step = STEPS[stepIndex]?.id;
    if (step === "personal") return validatePersonal(resume);
    if (step === "summary") return validateSummary(resume);
    if (step === "experience") return validateExperience(resume);
    if (step === "education") return validateEducation(resume);
    return {};
  }, [showErrors, stepIndex, resume]);

  const stepErrorCount = useMemo(() => {
    const step = STEPS[stepIndex]?.id;
    if (step === "personal") return Object.keys(validatePersonal(resume)).length;
    if (step === "summary") return Object.keys(validateSummary(resume)).length;
    if (step === "experience") return Object.keys(validateExperience(resume)).length;
    if (step === "education") return Object.keys(validateEducation(resume)).length;
    return 0;
  }, [stepIndex, resume]);

  const goNext = () => {
    if (stepErrorCount > 0) {
      setShowErrors(true);
      toast.error("Please fix the highlighted fields before continuing.");
      return;
    }
    goToStep(Math.min(stepIndex + 1, STEPS.length - 1));
  };


  if (query.isPending) {
    return (
      <AppShell>
        <div className="section-shell space-y-4 py-10">
          <Skeleton className="h-10 w-72" />
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-[520px] rounded-xl" />
            <Skeleton className="h-[520px] rounded-xl" />
          </div>
        </div>
      </AppShell>
    );
  }

  if (query.isError) {
    return (
      <AppShell>
        <div className="section-shell py-16 text-center">
          <h1 className="font-display text-xl font-bold">We couldn't open this resume</h1>
          <p className="mt-2 text-sm text-muted-foreground">{(query.error as Error).message}</p>
          <Button className="mt-6" onClick={() => navigate({ to: "/dashboard" })}>
            Back to dashboard
          </Button>
        </div>
      </AppShell>
    );
  }

  const completion = resumeCompletion(resume);
  const Current = STEPS[stepIndex]!.Component;

  const saveBadge = {
    idle: { icon: <Save className="h-3.5 w-3.5" aria-hidden="true" />, text: "All changes saved" },
    saving: { icon: <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />, text: "Saving…" },
    saved: { icon: <Check className="h-3.5 w-3.5" aria-hidden="true" />, text: "Saved successfully" },
    error: { icon: <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />, text: "Save failed" },
  }[saveState];

  return (
    <AppShell>
      <div className="section-shell py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard">
                <ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" /> Back
              </Link>
            </Button>
            <Input
              value={title}
              aria-label="Resume name"
              className="h-10 max-w-xs font-semibold"
              onChange={(e) => {
                setTitle(e.target.value);
                scheduleSave({ title: e.target.value });
              }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              role="status"
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                saveState === "error"
                  ? "bg-destructive/10 text-destructive"
                  : "bg-secondary text-muted-foreground"
              }`}
            >
              {saveBadge.icon}
              {saveBadge.text}
            </span>
            <Select
              value={template}
              onValueChange={(v) => {
                const next = v as TemplateId;
                setTemplate(next);
                scheduleSave({ template: next });
              }}
            >
              <SelectTrigger className="w-40" aria-label="Resume template">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RESUME_TEMPLATES.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportResumeToPdf(resume, template, title)}
            >
              <Download className="mr-1.5 h-4 w-4" aria-hidden="true" /> PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void exportResumeToDocx(resume, title)}
            >
              <Download className="mr-1.5 h-4 w-4" aria-hidden="true" /> DOCX
            </Button>
          </div>
        </div>

        <div className="mt-5 print:hidden">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Step {stepIndex + 1} of {STEPS.length} · {STEPS[stepIndex]!.label}
            </span>
            <span>{completion}% complete</span>
          </div>
          <Progress value={((stepIndex + 1) / STEPS.length) * 100} className="mt-2 h-2" />
          <nav aria-label="Resume sections" className="mt-3 flex flex-wrap gap-2">
            {STEPS.map((step, index) => (
              <button
                key={step.id}
                type="button"
                aria-current={index === stepIndex ? "step" : undefined}
                onClick={() => goToStep(index)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  index === stepIndex
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {step.label}
              </button>
            ))}
          </nav>
        </div>

        <Tabs
          value={mobileTab}
          onValueChange={(v) => setMobileTab(v as "edit" | "preview")}
          className="mt-6 lg:hidden print:hidden"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="edit">Edit</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card className={`${mobileTab === "edit" ? "" : "hidden"} lg:block print:hidden`}>
            <CardContent className="p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold">{STEPS[stepIndex]!.label}</h2>
              <div className="mt-5 animate-rise">
                <Current resume={resume} update={update} errors={errors} />
              </div>
              <div className="mt-8 flex items-center justify-between gap-3">
                <Button
                  variant="outline"
                  disabled={stepIndex === 0}
                  onClick={() => goToStep(Math.max(0, stepIndex - 1))}
                >
                  <ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" /> Previous
                </Button>
                <Button onClick={goNext} disabled={stepIndex === STEPS.length - 1}>
                  Next <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className={`${mobileTab === "preview" ? "" : "hidden"} lg:block`}>
            <div className="lg:sticky lg:top-24">
              <div className="overflow-x-auto rounded-xl bg-secondary/40 p-3 print:bg-transparent print:p-0">
                <ResumePreview resume={resume} template={template} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
