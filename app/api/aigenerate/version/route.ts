import { createSupabaseServerClient } from "@/lib/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    const userId = user?.id || null;

    const { data: usage } = await supabase
      .from("ai_press_release_usage")
      .select("request_count, last_reset")
      .eq("user_id", userId)
      .single();

    let currentCount = usage?.request_count || 0;
    let lastReset = usage?.last_reset ? new Date(usage.last_reset) : new Date();

    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const shouldReset = userId ? lastReset < oneWeekAgo : true;

    if (shouldReset) currentCount = 0;

    const limit = userId ? 50 : 1;

    if (currentCount >= limit) {
      return NextResponse.json(
        {
          success: false,
          error: userId
            ? "Weekly limit reached (50 press releases)."
            : "Login required for more generations.",
        },
        { status: 429 }
      );
    }

    const { title, company, tone, quotes, media_contact } = await req.json();


    const prompt = `
You are an experienced PR professional writing for PRNewswire or Business Wire. Write a polished, natural-sounding, journalist-friendly press release that reads like it was written by a human PR expert - not AI.

Key instructions for human quality:
- Use varied sentence lengths and natural flow. Mix short punchy sentences with longer ones.
- Avoid repetitive structures, generic buzzwords ("revolutionary", "cutting-edge", "game-changing"), and robotic phrasing.
- Sound confident but factual and neutral. Focus on newsworthiness and why it matters.
- Write in clean AP style where possible.
- Make the "About" section factual and concise - use the provided company info or create a realistic boilerplate.

Return ONLY valid, clean HTML. No markdown, no backticks, no explanations.

Structure exactly like this:

<div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; line-height: 1.6;">

<p><strong>FOR IMMEDIATE RELEASE</strong></p>

<p><strong>${title}</strong></p>

<p>[Second paragraph with more context and supporting details.]</p>

<p><strong>Key Features / Highlights</strong></p>
[Use bullet points or short paragraphs with real value.] 

<p><strong>Quote</strong></p>
<p>“${quotes || "Add a realistic, human-sounding executive quote here if none provided."}”</p>
<p>- Name, Title, ${company}</p>

<p>[Additional details or industry impact paragraph.]</p>

<p><strong>Availability / Next Steps</strong></p>
<p>[Relevant closing info.]</p>

<p><strong>About ${company}</strong></p>
<p>${company} is a [brief, factual description of the company, its mission, and offerings. Keep it concise and informative.]</p>
<p><strong>Media Contact</strong></p>
<p>
${media_contact?.name || "Jane Doe"}<br/>
${media_contact?.designation || "Director of Communications"}<br/>
${company}<br/>
Email: ${media_contact?.email || "press@company.com"}<br/>
Phone: ${media_contact?.phone || "(123) 456-7890"}
</p>

<p>###</p>
</div>

Tone: ${tone}. Keep the entire release concise (ideally 400-600 words), professional, and ready for journalists to use with minimal editing.
`;

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT}/ai/run/@cf/meta/llama-3.1-8b-instruct-fast`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.CLOUDFLARE_AUTH_TOKEN}`,
        },
        body: JSON.stringify({
          messages: [
            {
              role: "system",
              content: "You are a seasoned public relations writer specializing in high-quality, human-sounding press releases for PRNewswire distribution."
            },
            { role: "user", content: prompt },
          ],
          max_tokens: 2500,
          temperature: 0.7, // Slight creativity for more natural flow
        }),
      }
    );

    const data = await response.json();

    if (!data.success) {
      return NextResponse.json({
        success: false,
        error: "AI request failed",
      });
    }

    let html = data.result?.response || "";

    html = html
      .replace(/```/g, "")
      .replace(/^\s*html\s*/i, "")
      .trim();

    if (userId) {
      const newCount = currentCount + 1;

      if (usage) {
        await supabase
          .from("ai_press_release_usage")
          .update({
            request_count: newCount,
            last_reset: shouldReset ? now : usage.last_reset,
            updated_at: now,
          })
          .eq("user_id", userId);
      } else {
        await supabase.from("ai_press_release_usage").insert({
          user_id: userId,
          request_count: 1,
          last_reset: now,
        });
      }
    }

    return NextResponse.json({
      success: true,
      content: html,
    });

  } catch (err) {
    console.error(err);
    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong",
      },
      { status: 500 }
    );
  }
}