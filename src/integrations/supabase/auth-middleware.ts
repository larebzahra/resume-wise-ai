import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

export const requireSupabaseAuth = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  const request = getRequest();

  const SUPABASE_URL = process.env["SUPABASE_URL"];
  const SUPABASE_PUBLISHABLE_KEY =
    process.env["SUPABASE_PUBLISHABLE_KEY"];

  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new Error(
      "Supabase environment variables are missing on the server.",
    );
  }

  if (!request) {
    throw new Error("Unauthorized: No request available.");
  }

  const authHeader = request.headers.get("authorization");

  if (!authHeader) {
    throw new Error("Unauthorized: No authorization header provided.");
  }

  if (!authHeader.toLowerCase().startsWith("bearer ")) {
    throw new Error("Unauthorized: Invalid authorization header.");
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    throw new Error("Unauthorized: Empty access token.");
  }

  const supabase = createClient<Database>(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !user) {
    console.error("[Supabase Auth] Invalid access token:", error?.message);
    throw new Error("Unauthorized: Invalid or expired token.");
  }

  return next({
    context: {
      supabase,
      userId: user.id,
      user,
    },
  });
});