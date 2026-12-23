import { NextResponse } from "next/server";
import { authenticateMcpRequest, serveMcp } from "@/lib/mcp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function allowedOrigins() {
  return (process.env.MCP_ALLOWED_ORIGINS || "").split(",").map((value) => value.trim()).filter(Boolean);
}
function originHeaders(request: Request): Headers | null {
  const origin = request.headers.get("origin");
  if (!origin) return new Headers();
  if (!allowedOrigins().includes(origin)) return null;
  return new Headers({ "Access-Control-Allow-Origin": origin, "Vary": "Origin", "Access-Control-Allow-Credentials": "true" });
}
function metadataUrl(request: Request) {
  const base = (process.env.NEXT_PUBLIC_BASE_URL || new URL(request.url).origin).replace(/\/$/, "");
  return `${base}/.well-known/oauth-protected-resource/api/mcp`;
}
function unauthorized(request: Request, headers: Headers) {
  headers.set("WWW-Authenticate", `Bearer resource_metadata="${metadataUrl(request)}", scope="openid"`);
  return NextResponse.json({ error: "unauthorized", error_description: "A valid Supabase OAuth access token is required." }, { status: 401, headers });
}

export async function OPTIONS(request: Request) {
  const headers = originHeaders(request);
  if (!headers) return new NextResponse(null, { status: 403 });
  headers.set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type, MCP-Protocol-Version, MCP-Session-Id, Last-Event-ID");
  headers.set("Access-Control-Max-Age", "600");
  return new NextResponse(null, { status: 204, headers });
}

async function handle(request: Request) {
  const headers = originHeaders(request);
  if (!headers) return NextResponse.json({ error: "origin_not_allowed" }, { status: 403 });
  const authenticated = await authenticateMcpRequest(request);
  if (!authenticated) return unauthorized(request, headers);
  try {
    const response = await serveMcp(request, authenticated.identity.id, authenticated.supabase, authenticated.authInfo);
    const merged = new Headers(response.headers);
    headers.forEach((value, key) => merged.set(key, value));
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers: merged });
  } catch (error) {
    console.error("MCP request failed", error);
    return NextResponse.json({ error: "mcp_request_failed" }, { status: 500, headers });
  }
}

export const GET = handle;
export const POST = handle;
export const DELETE = handle;
