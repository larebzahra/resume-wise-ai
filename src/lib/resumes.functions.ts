import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { emptyResume, isTemplateId, normalizeResume } from "./resume";
import type { ResumeContent } from "./resume";

export type ResumeRow = {
  id: string;
  title: string;
  template: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export type ResumeRecord = ResumeRow & { content: ResumeContent };

const SELECT = "id, title, template, status, created_at, updated_at";

export const listResumes = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ResumeRow[]> => {
    const { data, error } = await context.supabase
      .from("resumes")
      .select(SELECT)
      .eq("user_id", context.userId)
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getResume = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => {
    if (!input?.id) throw new Error("Missing resume id.");
    return input;
  })
  .handler(async ({ data, context }): Promise<ResumeRecord> => {
    const { data: row, error } = await context.supabase
      .from("resumes")
      .select(`${SELECT}, content`)
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) throw new Error("Resume not found.");
    return { ...row, content: normalizeResume(row.content) };
  });

export const createResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { title?: string; template?: string; content?: unknown }) => input ?? {})
  .handler(async ({ data, context }): Promise<ResumeRecord> => {
    const template = data.template && isTemplateId(data.template) ? data.template : "modern";
    const content = data.content ? normalizeResume(data.content) : emptyResume();
    const { data: row, error } = await context.supabase
      .from("resumes")
      .insert({
        user_id: context.userId,
        title: (data.title ?? "").trim() || "Untitled resume",
        template,
        content: content as unknown as never,
      })
      .select(`${SELECT}, content`)
      .single();
    if (error) throw new Error(error.message);
    return { ...row, content: normalizeResume(row.content) };
  });

export const updateResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: { id: string; title?: string; template?: string; content?: unknown; status?: string }) => {
      if (!input?.id) throw new Error("Missing resume id.");
      return input;
    },
  )
  .handler(async ({ data, context }) => {
    const patch: {
      title?: string;
      template?: string;
      status?: string;
      content?: never;
    } = {};
    if (typeof data.title === "string") patch.title = data.title.trim() || "Untitled resume";
    if (data.template && isTemplateId(data.template)) patch.template = data.template;
    if (data.status) patch.status = data.status;
    if (data.content !== undefined) patch.content = normalizeResume(data.content) as unknown as never;

    const { data: row, error } = await context.supabase
      .from("resumes")
      .update(patch)
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .select(SELECT)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) throw new Error("Resume not found.");
    return row as ResumeRow;
  });

export const duplicateResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => {
    if (!input?.id) throw new Error("Missing resume id.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { data: source, error } = await context.supabase
      .from("resumes")
      .select("title, template, content")
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!source) throw new Error("Resume not found.");

    const { data: row, error: insertError } = await context.supabase
      .from("resumes")
      .insert({
        user_id: context.userId,
        title: `${source.title} (copy)`.slice(0, 120),
        template: source.template,
        content: source.content,
      })
      .select(SELECT)
      .single();
    if (insertError) throw new Error(insertError.message);
    return row as ResumeRow;
  });

export const deleteResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => {
    if (!input?.id) throw new Error("Missing resume id.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("resumes")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { id: data.id };
  });
