import { createSupabaseServerClient } from "@/lib/server";
import { analyzeGeoDraftText } from "@/lib/pressReleaseAI";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id;
    let usage: { request_count: number; last_reset: string } | null = null;
    if (userId) {
      const { data } = await supabase.from("ai_press_release_usage").select("request_count,last_reset").eq("user_id", userId).maybeSingle();
      usage = data;
    }
    const now = new Date();
    const expired = !usage || now.getTime() - new Date(usage.last_reset).getTime() > 7 * 24 * 60 * 60 * 1000;
    const currentCount = expired ? 0 : usage!.request_count;
    if (currentCount >= (userId ? 10 : 1)) {
      return NextResponse.json({ error: userId ? "You have reached your weekly limit of 10 GEO analyses. Please try again next week." : "Anonymous users are limited to 1 analysis. Please log in for more." }, { status: 429 });
    }
    const body = await req.json();
    const draft = typeof body.draft === "string" ? body.draft : "";
    if (draft.trim().length < 100) return NextResponse.json({ error: "Please provide a valid press release draft." }, { status: 400 });
    const result = await analyzeGeoDraftText(draft);
    if (userId) {
      const nextCount = currentCount + 1;
      const write = usage
        ? await supabase.from("ai_press_release_usage").update({ request_count: nextCount, last_reset: expired ? now.toISOString() : usage.last_reset, updated_at: now.toISOString() }).eq("user_id", userId)
        : await supabase.from("ai_press_release_usage").insert({ user_id: userId, request_count: nextCount, last_reset: now.toISOString() });
      if (write.error) console.error("Could not record GEO usage", write.error);
    }
    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error("GEO analysis failed", error);
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Something went wrong" }, { status: 500 });
  }
}
