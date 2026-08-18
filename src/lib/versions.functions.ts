import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { normalizeResume } from "./resume";
import type { ResumeContent } from "./resume";

export type ResumeVersion = {
  id: string;
  resumeId: string;
  label: string;
  createdAt: string;
};

export const listVersions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { resumeId: string }) => {
    if (!input?.resumeId) throw new Error("Missing resume id.");
    return input;
  })
  .handler(async ({ data, context }): Promise<ResumeVersion[]> => {
    const { data: rows, error } = await context.supabase
      .from("resume_versions")
      .select("id, resume_id, label, created_at")
      .eq("user_id", context.userId)
      .eq("resume_id", data.resumeId)
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) throw new Error(error.message);
    return (rows ?? []).map((row) => ({
      id: row.id,
      resumeId: row.resume_id,
      label: row.label,
      createdAt: row.created_at,
    }));
  });

export const saveVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { resumeId: string; label?: string; content: unknown }) => {
    if (!input?.resumeId) throw new Error("Missing resume id.");
    return input;
  })
  .handler(async ({ data, context }): Promise<ResumeVersion> => {
    const { data: row, error } = await context.supabase
      .from("resume_versions")
      .insert({
        user_id: context.userId,
        resume_id: data.resumeId,
        label: (data.label ?? "").trim() || "Snapshot",
        content: normalizeResume(data.content) as unknown as never,
      })
      .select("id, resume_id, label, created_at")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id, resumeId: row.resume_id, label: row.label, createdAt: row.created_at };
  });

export const restoreVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { versionId: string }) => {
    if (!input?.versionId) throw new Error("Missing version id.");
    return input;
  })
  .handler(async ({ data, context }): Promise<{ resumeId: string; content: ResumeContent }> => {
    const { data: version, error } = await context.supabase
      .from("resume_versions")
      .select("resume_id, content")
      .eq("id", data.versionId)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!version) throw new Error("Version not found.");

    const content = normalizeResume(version.content);
    const { error: updateError } = await context.supabase
      .from("resumes")
      .update({ content: content as unknown as never })
      .eq("id", version.resume_id)
      .eq("user_id", context.userId);
    if (updateError) throw new Error(updateError.message);

    return { resumeId: version.resume_id, content };
  });
