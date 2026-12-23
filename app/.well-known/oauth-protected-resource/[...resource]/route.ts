import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ resource: string[] }> }) {
  const { resource } = await context.params;
  const resourcePath = `/${resource.join("/")}`;
  if (!["/api/mcp", "/api/mcp/"].includes(resourcePath)) return NextResponse.json({ error: "Protected resource metadata not found." }, { status: 404 });
  const origin = (process.env.NEXT_PUBLIC_BASE_URL || new URL(request.url).origin).replace(/\/$/, "");
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  if (!supabaseUrl) return NextResponse.json({ error: "OAuth authorization server is not configured." }, { status: 503 });
  return NextResponse.json({
    resource: `${origin}/api/mcp/`,
    authorization_servers: [`${supabaseUrl}/auth/v1`],
    bearer_methods_supported: ["header"],
    scopes_supported: ["openid", "email", "profile"],
  }, { headers: { "Cache-Control": "public, max-age=300" } });
}
