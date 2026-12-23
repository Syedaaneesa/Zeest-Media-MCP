import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

// The source archive has no generated Database type; use an ungenerated client schema here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Supabase = SupabaseClient<any, "public", any, any>;

async function reserveWeeklyUsage(userId: string, supabase: Supabase) {
  const { data, error } = await supabase.from("ai_press_release_usage")
    .select("request_count,last_reset").eq("user_id", userId).maybeSingle();
  if (error) throw new Error(`Unable to check AI usage: ${error.message}`);
  const now = new Date();
  const oldReset = data?.last_reset ? new Date(data.last_reset) : now;
  const expired = now.getTime() - oldReset.getTime() > 7 * 24 * 60 * 60 * 1000;
  const count = expired ? 0 : data?.request_count || 0;
  if (count >= 10) throw new Error("Weekly AI usage limit reached (10 requests). Try again next week.");
  // Atomic increments are not available in this existing schema, matching the existing route's usage behavior.
  const next = count + 1;
  const write = data
    ? await supabase.from("ai_press_release_usage").update({ request_count: next, last_reset: expired ? now.toISOString() : data.last_reset, updated_at: now.toISOString() }).eq("user_id", userId)
    : await supabase.from("ai_press_release_usage").insert({ user_id: userId, request_count: next, last_reset: now.toISOString() });
  if (write.error) throw new Error(`Unable to record AI usage: ${write.error.message}`);
}

async function cloudflareAI(prompt: string, maxTokens: number) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT}/ai/run/@cf/meta/llama-3.1-8b-instruct-fast`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.CLOUDFLARE_AUTH_TOKEN}` },
    body: JSON.stringify({ messages: [{ role: "system", content: "You are an experienced professional press release writer and editor. Preserve supplied facts; do not invent specifics." }, { role: "user", content: prompt }], max_tokens: maxTokens }),
  });
  const payload = await response.json();
  if (!response.ok || payload.success !== true) throw new Error("The AI service could not complete this request.");
  const text = payload.result?.response ?? payload.result?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw new Error("The AI service returned an empty result.");
  return text.trim();
}

export async function generatePressReleaseText(input: { title: string; company: string; tone?: string; quote?: string }) {
  const prompt = `Write a publication-ready, natural-sounding press release draft of approximately 500-700 words. Use a professional newsroom tone, factual restraint, clear headline and lead, informative body, any supplied quote, and a concise company background. Do not invent figures, dates, locations, claims, or URLs. Avoid generic AI phrases. Tone: ${input.tone || "Professional"}.\n\nAnnouncement: ${input.title}\nCompany: ${input.company}\nQuote (optional): ${input.quote || "None supplied"}\n\nReturn only the press release draft.`;
  return cloudflareAI(prompt, 2500);
}

export async function generatePressRelease(input: { title: string; company: string; tone?: string; quote?: string; userId: string; supabase: Supabase }) {
  await reserveWeeklyUsage(input.userId, input.supabase);
  return generatePressReleaseText(input);
}

export async function analyzeGeoDraftText(draft: string) {
  if (draft.trim().length < 100) throw new Error("Please provide a press release draft of at least 100 characters.");
  const prompt = `Analyze this press release for generative engine optimization. Score 0-100 on clear who/what/when/where/why, extractable entities, factual density, structure, and low promotional fluff. Return only JSON with keys score (integer), analysis (2-4 sentences), flags (array of quoted problems), and optimized (a polished version preserving facts, without fabricated facts). Draft:\n${draft.trim()}`;
  const raw = await cloudflareAI(prompt, Math.min(6000, Math.max(1500, Math.ceil(draft.length / 3.5 * 1.6) + 600)));
  let result: { score?: number; analysis?: string; flags?: string[]; optimized?: string };
  try {
    result = JSON.parse(raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
  } catch {
    throw new Error("GEO analyzer returned an invalid response.");
  }
  if (typeof result.score !== "number" || typeof result.analysis !== "string" || typeof result.optimized !== "string") throw new Error("GEO analyzer returned an incomplete response.");
  return { score: Math.min(100, Math.max(0, Math.round(result.score))), analysis: result.analysis, flags: Array.isArray(result.flags) ? result.flags : [], optimized: result.optimized };
}

export async function analyzeGeoDraft(draft: string, userId: string, supabase: Supabase) {
  await reserveWeeklyUsage(userId, supabase);
  return analyzeGeoDraftText(draft);
}
