import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Copy,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  createResume,
  deleteResume,
  duplicateResume,
  listResumes,
  updateResume,
  type ResumeRow,
} from "@/lib/resumes.functions";
import {
  isTemplateId,
  templateName,
  PENDING_TEMPLATE_KEY,
  type TemplateId,
} from "@/lib/resume";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
  head: () => ({
    meta: [
      { title: "Your resumes — Resume Wise AI" },
      {
        name: "description",
        content: "Create, edit, duplicate and organise every resume in your Resume Wise AI library.",
      },
      { property: "og:title", content: "Your resume library — Resume Wise AI" },
      { property: "og:description", content: "Manage all of your AI-built resumes in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
});

type SortKey = "updated" | "newest" | "oldest";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function DashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchResumes = useServerFn(listResumes);
  const create = useServerFn(createResume);
  const update = useServerFn(updateResume);
  const duplicate = useServerFn(duplicateResume);
  const remove = useServerFn(deleteResume);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("updated");
  const [renameTarget, setRenameTarget] = useState<ResumeRow | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ResumeRow | null>(null);

  const resumesQuery = useQuery({
    queryKey: ["resumes"],
    queryFn: () => fetchResumes(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["resumes"] });

  const createMutation = useMutation({
    mutationFn: (template?: TemplateId) =>
      create({ data: { title: "Untitled resume", template: template ?? "modern" } }),
    onSuccess: (row) => {
      invalidate();
      navigate({ to: "/builder/$resumeId", params: { resumeId: row.id } });
    },
    onError: (error: Error) => toast.error(error.message || "Could not create the resume."),
  });

  // A template chosen on the public /resume-templates page starts a new resume here.
  const createRef = useRef(createMutation.mutate);
  createRef.current = createMutation.mutate;
  useEffect(() => {
    let pending: string | null = null;
    try {
      pending = window.localStorage.getItem(PENDING_TEMPLATE_KEY);
      if (pending) window.localStorage.removeItem(PENDING_TEMPLATE_KEY);
    } catch {
      pending = null;
    }
    if (pending && isTemplateId(pending)) {
      toast.info(`Starting a new resume with the ${templateName(pending)} template`);
      createRef.current(pending);
    }
  }, []);


  const renameMutation = useMutation({
    mutationFn: (input: { id: string; title: string }) => update({ data: input }),
    onSuccess: () => {
      invalidate();
      setRenameTarget(null);
      toast.success("Resume renamed");
    },
    onError: (error: Error) => toast.error(error.message || "Rename failed."),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => duplicate({ data: { id } }),
    onSuccess: () => {
      invalidate();
      toast.success("Resume duplicated");
    },
    onError: (error: Error) => toast.error(error.message || "Duplicate failed."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: () => {
      invalidate();
      setDeleteTarget(null);
      toast.success("Resume deleted");
    },
    onError: (error: Error) => toast.error(error.message || "Delete failed."),
  });

  const resumes = useMemo(() => {
    const list = [...(resumesQuery.data ?? [])];
    const term = search.trim().toLowerCase();
    const filtered = term
      ? list.filter(
          (r) =>
            r.title.toLowerCase().includes(term) ||
            templateName(r.template).toLowerCase().includes(term),
        )
      : list;
    return filtered.sort((a, b) => {
      if (sort === "newest") return b.created_at.localeCompare(a.created_at);
      if (sort === "oldest") return a.created_at.localeCompare(b.created_at);
      return b.updated_at.localeCompare(a.updated_at);
    });
  }, [resumesQuery.data, search, sort]);

  return (
    <AppShell>
      <div className="section-shell py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold sm:text-3xl">Your resumes</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Build, refine and export ATS-ready resumes. Every change saves automatically.
            </p>
          </div>
          <Button onClick={() => createMutation.mutate(undefined)} disabled={createMutation.isPending}>
            {createMutation.isPending ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            )}
            New resume
          </Button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              className="pl-9"
              value={search}
              aria-label="Search resumes"
              placeholder="Search by name or template"
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="sm:w-56" aria-label="Sort resumes">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="updated">Last updated</SelectItem>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-8">
          {resumesQuery.isPending ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-44 rounded-xl" />
              ))}
            </div>
          ) : resumesQuery.isError ? (
            <Card>
              <CardContent className="space-y-3 py-10 text-center">
                <p className="text-sm font-semibold">We couldn't load your resumes</p>
                <p className="text-sm text-muted-foreground">
                  {(resumesQuery.error as Error).message}
                </p>
                <Button variant="outline" onClick={() => resumesQuery.refetch()}>
                  Try again
                </Button>
              </CardContent>
            </Card>
          ) : resumes.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary">
                  <FileText className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
                </span>
                <p className="text-base font-semibold">
                  {search ? "No resumes match your search" : "Create your first resume"}
                </p>
                <p className="max-w-md text-sm text-muted-foreground">
                  {search
                    ? "Try a different name or clear the search field."
                    : "Start from a blank ATS-friendly template and fill it in step by step."}
                </p>
                {search ? (
                  <Button variant="outline" onClick={() => setSearch("")}>
                    Clear search
                  </Button>
                ) : (
                  <Button onClick={() => createMutation.mutate(undefined)} disabled={createMutation.isPending}>
                    <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> New resume
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {resumes.map((resume) => (
                <Card key={resume.id} className="flex flex-col transition-shadow hover:shadow-soft">
                  <CardContent className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to="/builder/$resumeId"
                        params={{ resumeId: resume.id }}
                        className="line-clamp-2 font-display text-base font-bold hover:text-primary"
                      >
                        {resume.title}
                      </Link>
                      <Badge variant="secondary">{templateName(resume.template)}</Badge>
                    </div>
                    <dl className="space-y-1 text-xs text-muted-foreground">
                      <div className="flex justify-between gap-2">
                        <dt>Last updated</dt>
                        <dd className="font-medium text-foreground">{formatDate(resume.updated_at)}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt>Created</dt>
                        <dd>{formatDate(resume.created_at)}</dd>
                      </div>
                    </dl>
                    <div className="mt-auto flex flex-wrap gap-2 pt-2">
                      <Button size="sm" asChild>
                        <Link to="/builder/$resumeId" params={{ resumeId: resume.id }}>
                          Open
                        </Link>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setRenameTarget(resume);
                          setRenameValue(resume.title);
                        }}
                      >
                        <Pencil className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> Rename
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={duplicateMutation.isPending}
                        onClick={() => duplicateMutation.mutate(resume.id)}
                      >
                        <Copy className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> Duplicate
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => setDeleteTarget(resume)}
                      >
                        <Trash2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={Boolean(renameTarget)} onOpenChange={(open) => !open && setRenameTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename resume</DialogTitle>
            <DialogDescription>Give this resume a name you'll recognise later.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="rename-input">Resume name</Label>
            <Input
              id="rename-input"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && renameTarget && renameValue.trim()) {
                  renameMutation.mutate({ id: renameTarget.id, title: renameValue.trim() });
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button
              disabled={!renameValue.trim() || renameMutation.isPending}
              onClick={() =>
                renameTarget &&
                renameMutation.mutate({ id: renameTarget.id, title: renameValue.trim() })
              }
            >
              {renameMutation.isPending ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
              Save name
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this resume?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleteTarget?.title}” will be permanently removed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
            >
              Delete resume
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
