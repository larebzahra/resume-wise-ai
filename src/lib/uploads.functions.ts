import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type UploadRecord = {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  storagePath: string | null;
  createdAt: string;
};

export const recordUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      fileName: string;
      fileType: string;
      fileSize: number;
      storagePath?: string | null;
      extractedText: string;
    }) => {
      if (!input?.fileName) throw new Error("Missing file name.");
      if (!input?.extractedText?.trim()) throw new Error("We could not read any text from that file.");
      return input;
    },
  )
  .handler(async ({ data, context }): Promise<UploadRecord> => {
    const { data: row, error } = await context.supabase
      .from("resume_uploads")
      .insert({
        user_id: context.userId,
        file_name: data.fileName,
        file_type: data.fileType || "application/octet-stream",
        file_size: Math.max(0, Math.round(data.fileSize)),
        storage_path: data.storagePath ?? null,
        extracted_text: data.extractedText.slice(0, 200000),
      })
      .select("id, file_name, file_type, file_size, storage_path, created_at")
      .single();
    if (error) throw new Error(error.message);
    return {
      id: row.id,
      fileName: row.file_name,
      fileType: row.file_type,
      fileSize: row.file_size,
      storagePath: row.storage_path,
      createdAt: row.created_at,
    };
  });

export const listUploads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<UploadRecord[]> => {
    const { data, error } = await context.supabase
      .from("resume_uploads")
      .select("id, file_name, file_type, file_size, storage_path, created_at")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => ({
      id: row.id,
      fileName: row.file_name,
      fileType: row.file_type,
      fileSize: row.file_size,
      storagePath: row.storage_path,
      createdAt: row.created_at,
    }));
  });
