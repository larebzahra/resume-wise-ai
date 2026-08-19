import { supabase } from "@/integrations/supabase/client";
import {
  emptyResume,
  isTemplateId,
  normalizeResume,
} from "./resume";
import type { ResumeContent } from "./resume";

export type ResumeRow = {
  id: string;
  title: string;
  template: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export type ResumeRecord = ResumeRow & {
  content: ResumeContent;
};

const SELECT =
  "id, title, template, status, created_at, updated_at";

async function requireUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("You are not signed in. Please sign in again.");
  }

  return user;
}

export async function listResumes(): Promise<ResumeRow[]> {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("resumes")
    .select(SELECT)
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function getResume(
  id: string,
): Promise<ResumeRecord> {
  if (!id) {
    throw new Error("Missing resume id.");
  }

  const user = await requireUser();

  const { data, error } = await supabase
    .from("resumes")
    .select(`${SELECT}, content`)
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Resume not found.");
  }

  return {
    ...data,
    content: normalizeResume(data.content),
  };
}

export async function createResume(input?: {
  title?: string;
  template?: string;
  content?: unknown;
}): Promise<ResumeRecord> {
  const user = await requireUser();

  const template =
    input?.template && isTemplateId(input.template)
      ? input.template
      : "modern";

  const content = input?.content
    ? normalizeResume(input.content)
    : emptyResume();

  const { data, error } = await supabase
    .from("resumes")
    .insert({
      user_id: user.id,
      title:
        input?.title?.trim() || "Untitled resume",
      template,
      content: content as unknown as never,
    })
    .select(`${SELECT}, content`)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    ...data,
    content: normalizeResume(data.content),
  };
}

export async function updateResume(input: {
  id: string;
  title?: string;
  template?: string;
  content?: unknown;
  status?: string;
}) {
  if (!input?.id) {
    throw new Error("Missing resume id.");
  }

  const user = await requireUser();

  const patch: {
    title?: string;
    template?: string;
    status?: string;
    content?: never;
  } = {};

  if (typeof input.title === "string") {
    patch.title = input.title.trim() || "Untitled resume";
  }

  if (input.template && isTemplateId(input.template)) {
    patch.template = input.template;
  }

  if (input.status) {
    patch.status = input.status;
  }

  if (input.content !== undefined) {
    patch.content =
      normalizeResume(input.content) as unknown as never;
  }

  const { data, error } = await supabase
    .from("resumes")
    .update(patch)
    .eq("id", input.id)
    .eq("user_id", user.id)
    .select(SELECT)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Resume not found.");
  }

  return data as ResumeRow;
}

export async function duplicateResume(id: string) {
  if (!id) {
    throw new Error("Missing resume id.");
  }

  const user = await requireUser();

  const { data: source, error } = await supabase
    .from("resumes")
    .select("title, template, content")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!source) {
    throw new Error("Resume not found.");
  }

  const { data, error: insertError } = await supabase
    .from("resumes")
    .insert({
      user_id: user.id,
      title: `${source.title} (copy)`.slice(0, 120),
      template: source.template,
      content: source.content,
    })
    .select(SELECT)
    .single();

  if (insertError) {
    throw new Error(insertError.message);
  }

  return data as ResumeRow;
}

export async function deleteResume(id: string) {
  if (!id) {
    throw new Error("Missing resume id.");
  }

  const user = await requireUser();

  const { error } = await supabase
    .from("resumes")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  return { id };
}