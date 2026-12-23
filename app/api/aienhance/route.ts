import { createSupabaseServerClient } from "@/lib/server";
import { NextResponse } from "next/server";

const CF_URL = `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT}/ai/run/@cf/meta/llama-3.1-8b-instruct-fast`;

type Msg = { role: "system" | "user" | "assistant"; content: string };

async function callAI(messages: Msg[], maxTokens: number) {
  const res = await fetch(CF_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.CLOUDFLARE_AUTH_TOKEN}`,
    },
    body: JSON.stringify({ messages, max_tokens: maxTokens }),
  });
  
  const data = await res.json();
  if (!data.success) {
    throw new Error("AI service error: " + JSON.stringify(data.errors));
  }

  const r = data.result;
  const rawText = r?.response ?? r?.choices?.[0]?.message?.content ?? "";
  const text = typeof rawText === "string" ? rawText : JSON.stringify(rawText);

  const finishReason = r?.choices?.[0]?.finish_reason;
  const used = r?.usage?.completion_tokens;
  const truncated =
    finishReason === "length" ||
    (typeof used === "number" && used >= maxTokens - 5);

  return { text, truncated };
}

// Keeps asking the model to continue if the output was cut off
async function callAIFull(messages: Msg[], maxTokens: number, maxRounds = 3) {
  let full = "";
  let msgs = [...messages];

  for (let i = 0; i < maxRounds; i++) {
    const { text, truncated } = await callAI(msgs, maxTokens);
    full += text;
    if (!truncated) return { text: full, complete: true };

    msgs = [
      ...messages,
      { role: "assistant", content: full },
      {
        role: "user",
        content:
          "Continue exactly from where you stopped. Do not repeat anything. Output only the remaining text.",
      },
    ];
  }
  return { text: full, complete: false };
}

function extractJson(raw: string) {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON found");
  }
  return JSON.parse(raw.slice(start, end + 1));
}

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const userId = user?.id || null;

    // Usage tracking (table: ai_press_release_usage)
    // Note: .eq("user_id", null) never matches, so only query for logged-in users.
    let usage: { request_count: number; last_reset: string } | null = null;
    if (userId) {
      const { data } = await supabase
        .from("ai_press_release_usage")
        .select("request_count, last_reset")
        .eq("user_id", userId)
        .maybeSingle();
      usage = data;
    }

    let currentCount = 0;
    let lastReset = new Date();

    if (usage) {
      currentCount = usage.request_count;
      lastReset = new Date(usage.last_reset);
    }

    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const shouldReset = userId ? lastReset < oneWeekAgo : true;

    if (shouldReset) {
      currentCount = 0;
    }

    const limit = userId ? 10 : 1;

    if (currentCount >= limit) {
      return NextResponse.json(
        {
          error: userId
            ? "You have reached your weekly limit of 10 GEO analyses. Please try again next week."
            : "Anonymous users are limited to 1 analysis. Please log in for more.",
        },
        { status: 429 }
      );
    }

    const { draft } = await req.json();

    if (!draft || typeof draft !== "string" || draft.trim().length < 100) {
      return NextResponse.json(
        { error: "Please provide a valid press release draft." },
        { status: 400 }
      );
    }

    const cleanDraft = draft.trim();

    // ~3.5 chars per token; the rewrite is about the same size as the draft plus extras
    const estTokens = Math.ceil(cleanDraft.length / 3.5);
    const optimizeMaxTokens = Math.min(
      6000,
      Math.max(1500, Math.ceil(estTokens * 1.6) + 600)
    );

    const analysisPrompt = `
You are a Generative Engine Optimization (GEO) specialist. Audit the press release draft below.

Score 0-100 based on:
- Who/What/When/Where/Why in the first 75-100 words
- Clear extractable entities (company, product, category, location, date)
- Absence of promotional fluff
- Clean structure for bullet extraction
- Newsworthiness and factual density

Return ONLY this JSON (no markdown, no extra text):
{"score": <integer 0-100>, "analysis": "<2-4 sentences>", "flags": ["<promotional phrase>", "..."]}

DRAFT:
"""
${cleanDraft}
"""`;

    const optimizePrompt = `
Rewrite the press release draft below so AI systems (ChatGPT, Perplexity, Gemini, Claude) can extract and cite it.

Rules:
1. The first 75-100 words must clearly answer Who, What, When, Where, Why.
2. Remove promotional fluff ("revolutionary", "game-changing", "cutting-edge", "excited to announce", etc.).
3. Right after the lead, add:
### Key Takeaways
- bullet
- bullet
- bullet
4. End with an entity-rich boilerplate: full company name, what it does, key product/announcement, website.
5. Professional, media-ready tone. Do NOT invent facts. Preserve real quotes.
6. Output ONLY the finished press release in markdown. No preface, no commentary, no code fences.

DRAFT:
"""
${cleanDraft}
"""`;

    let analysisRes: Awaited<ReturnType<typeof callAI>>;
    let optimizeRes: Awaited<ReturnType<typeof callAIFull>>;
    try {
      [analysisRes, optimizeRes] = await Promise.all([
        callAI(
          [
            {
              role: "system",
              content: "You are a precise GEO expert. Respond with valid JSON only.",
            },
            { role: "user", content: analysisPrompt },
          ],
          700
        ),
        callAIFull(
          [
            {
              role: "system",
              content: "You are a senior press release editor. Output markdown only.",
            },
            { role: "user", content: optimizePrompt },
          ],
          optimizeMaxTokens
        ),
      ]);
    } catch (e) {
      console.error("AI call failed", e);
      return NextResponse.json(
        { success: false, error: "AI service error" },
        { status: 500 }
      );
    }

    let parsed: any;
    try {
      parsed = extractJson(analysisRes.text);
    } catch (e) {
      console.error("Failed to parse analysis", e, analysisRes.text);
      return NextResponse.json(
        { success: false, error: "Failed to parse analysis result" },
        { status: 500 }
      );
    }

    if (!optimizeRes.complete) {
      return NextResponse.json(
        {
          success: false,
          error: "The optimized draft was too long to generate. Try a shorter draft.",
        },
        { status: 422 }
      );
    }

    parsed.optimized = optimizeRes.text
      .replace(/^```(?:markdown|md)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    // Basic validation
    if (
      typeof parsed.score !== "number" ||
      !parsed.analysis ||
      !parsed.optimized
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid response structure from AI" },
        { status: 500 }
      );
    }

    // Update usage (only after a successful result)
    if (userId) {
      const newCount = currentCount + 1;

      if (usage) {
        await supabase
          .from("ai_press_release_usage")
          .update({
            request_count: newCount,
            last_reset: shouldReset ? now.toISOString() : usage.last_reset,
            updated_at: now.toISOString(),
          })
          .eq("user_id", userId);
      } else {
        await supabase.from("ai_press_release_usage").insert({
          user_id: userId,
          request_count: newCount,
          last_reset: now.toISOString(),
        });
      }
    }

    return NextResponse.json({
      success: true,
      result: {
        score: Math.min(100, Math.max(0, Math.round(parsed.score))),
        analysis: parsed.analysis,
        flags: Array.isArray(parsed.flags) ? parsed.flags : [],
        optimized: parsed.optimized,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}