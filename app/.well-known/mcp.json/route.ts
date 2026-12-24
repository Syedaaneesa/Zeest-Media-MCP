import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = (process.env.NEXT_PUBLIC_BASE_URL || new URL(request.url).origin).replace(/\/$/, "");
  return NextResponse.json(
    {
      name: "Zeest Media MCP",
      description: "Create and analyze private press-release drafts with Zeest Media.",
      url: `${origin}/api/mcp`,
      logo_uri: `${origin}/favicon.ico`,
      documentation_url: `${origin}/mcp`,
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
