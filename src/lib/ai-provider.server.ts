/**
 * Modular AI provider layer.
 *
 * Every AI feature talks to `chatJson()` only, so swapping the LLM provider
 * (Lovable AI Gateway today, OpenAI or any OpenAI-compatible API later) is a
 * configuration change, not a code change.
 */

export type ChatMessage = { role: "system" | "user"; content: string };

type ProviderConfig = {
  name: string;
  endpoint: string;
  model: string;
  headers: Record<string, string>;
};

function resolveProvider(): ProviderConfig {
  const provider = (process.env["AI_PROVIDER"] ?? "lovable").toLowerCase();

  if (provider === "openai") {
    const apiKey = process.env["OPENAI_API_KEY"];
    if (!apiKey) throw new Error("AI is not configured yet. Missing OPENAI_API_KEY.");
    return {
      name: "openai",
      endpoint: "https://api.openai.com/v1/chat/completions",
      model: process.env["AI_MODEL"] ?? "gpt-4o-mini",
      headers: { Authorization: `Bearer ${apiKey}` },
    };
  }

  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("AI is not configured yet. Missing gateway key.");
  return {
    name: "lovable",
    endpoint: "https://ai.gateway.lovable.dev/v1/chat/completions",
    model: process.env["AI_MODEL"] ?? "google/gemini-3.6-flash",
    headers: { "Lovable-API-Key": apiKey },
  };
}

export async function chatJson<T>(messages: ChatMessage[]): Promise<T> {
  const provider = resolveProvider();

  const response = await fetch(provider.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...provider.headers,
    },
    body: JSON.stringify({
      model: provider.model,
      messages,
      response_format: { type: "json_object" },
    }),
  });

  if (response.status === 429) {
    throw new Error("AI rate limit reached. Please try again in a moment.");
  }
  if (response.status === 402) {
    throw new Error("AI credits exhausted. Add credits to continue using AI features.");
  }
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`AI request failed (${response.status}): ${detail.slice(0, 200)}`);
  }

  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const raw = payload.choices?.[0]?.message?.content ?? "{}";
  const cleaned = raw
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error("The AI returned an unexpected response. Please retry.");
  }
}
