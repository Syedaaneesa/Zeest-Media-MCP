import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = (process.env.NEXT_PUBLIC_BASE_URL || new URL(request.url).origin).replace(/\/$/, "");
  const logoUrl = process.env.NEXT_PUBLIC_MCP_LOGO_URL || "https://zeestmedia.com/logo.png";
  return NextResponse.json(
    {
      name: "Zeest Media MCP",
      description: "Create and analyze private press-release drafts with Zeest Media.",
      url: `${origin}/api/mcp`,
      logo_uri: logoUrl,
      logo_url: logoUrl,
      icons: [{ src: logoUrl, mimeType: "image/png" }],
      documentation_url: `${origin}/mcp`,
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
