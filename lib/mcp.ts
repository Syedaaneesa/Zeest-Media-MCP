import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { pressPackages } from "@/lib/pressPackages";
import { generatePressRelease, analyzeGeoDraft } from "@/lib/pressReleaseAI";
import { toPressReleaseHtml } from "@/lib/pressReleaseHtml";

export type MCPIdentity = { id: string; email?: string };
// The source archive has no generated Database type; use an ungenerated client schema here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Supabase = SupabaseClient<any, "public", any, any>;

const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

function decodePayload(token: string): Record<string, unknown> | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

export async function authenticateMcpRequest(request: Request): Promise<{
  identity: MCPIdentity;
  supabase: Supabase;
  authInfo: { token: string; clientId: string; scopes: string[]; expiresAt: number };
} | null> {
  const header = request.headers.get("authorization") || "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) return null;
  const token = match[1];
  const claims = decodePayload(token);
  if (!claims) return null;
  const expectedIssuer = `${projectUrl.replace(/\/$/, "")}/auth/v1`;
  if (
    claims.iss !== expectedIssuer ||
    typeof claims.exp !== "number" || claims.exp <= Math.floor(Date.now() / 1000) ||
    typeof claims.sub !== "string" || !claims.sub ||
    typeof claims.client_id !== "string" || !claims.client_id
  ) return null;

  // Auth server validates signature, token revocation/expiry, and subject.
  const verifier = createClient(projectUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: { user }, error } = await verifier.auth.getUser(token);
  if (error || !user || user.id !== claims.sub) return null;

  const supabase = createClient(projectUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  }) as Supabase;
  return {
    identity: { id: user.id, email: user.email },
    supabase,
    authInfo: {
      token,
      clientId: claims.client_id,
      scopes: typeof claims.scope === "string" ? claims.scope.split(/\s+/).filter(Boolean) : [],
      expiresAt: claims.exp,
    },
  };
}

function textResult(value: unknown) {
  return { content: [{ type: "text" as const, text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] };
}

export function buildMcpServer(userId: string, supabase: Supabase) {
  const server = new McpServer({ name: "zeest-media", version: "1.0.0" });

  server.registerTool("generate_press_release_draft", {
    title: "Generate press release draft",
    description: "Generate a press release with Zeest Media's existing AI writer and save it as a private draft owned by your account. The saved body is formatted as Quill-compatible HTML with paragraphs, headings, lists, and emphasis. Creates drafts only; it never charges, orders, schedules, or publishes.",
    inputSchema: {
      title: z.string().min(4).max(180).describe("Announcement headline/topic"),
      company: z.string().min(1).max(160).describe("Company name"),
      tone: z.string().max(80).optional(),
      quote: z.string().max(1200).optional(),
    },
  }, async ({ title, company, tone, quote }) => {
    const content = toPressReleaseHtml(await generatePressRelease({ title, company, tone, quote, userId, supabase }));
    const inserted = await supabase.from("press_release").insert({
      user_id: userId, title, summary: `AI-generated draft for ${company}`, content, package: "299",
      method: "mcp", status: "draft",
    }).select("id,title,status,created_at").single();
    if (inserted.error) throw new Error(`Could not save draft: ${inserted.error.message}`);
    return textResult({ draft: inserted.data, content });
  });

  server.registerTool("save_press_release_draft", {
    title: "Save press release draft",
    description: "Save user-provided press-release copy as a private draft. Plain text is converted into Quill-compatible HTML; supported HTML is preserved safely. It is not submitted, scheduled, or published; no payment is taken.",
    inputSchema: {
      title: z.string().min(1).max(180),
      content: z.string().min(1).max(50000),
      summary: z.string().max(1500).optional(),
    },
  }, async ({ title, content, summary }) => {
    const htmlContent = toPressReleaseHtml(content);
    const { data, error } = await supabase.from("press_release").insert({
      user_id: userId, title, summary: summary || null, content: htmlContent, package: "299", method: "mcp", status: "draft",
    }).select("id,title,status,created_at").single();
    if (error) throw new Error(`Could not save draft: ${error.message}`);
    return textResult(data);
  });

  server.registerTool("list_my_press_release_drafts", {
    title: "List my press-release drafts",
    description: "List only your own saved draft press releases. Read-only; cannot publish or submit anything.",
    inputSchema: { limit: z.number().int().min(1).max(50).optional() },
  }, async ({ limit }) => {
    const { data, error } = await supabase.from("press_release")
      .select("id,title,summary,status,created_at")
      .eq("user_id", userId).eq("status", "draft")
      .order("created_at", { ascending: false }).limit(limit || 20);
    if (error) throw new Error(`Could not list drafts: ${error.message}`);
    return textResult(data || []);
  });

  server.registerTool("analyze_press_release_draft_geo", {
    title: "Analyze draft for GEO readiness",
    description: "Analyze supplied press-release text using Zeest Media's GEO analyzer. This does not change or publish a draft.",
    inputSchema: { draft: z.string().min(100).max(30000) },
  }, async ({ draft }) => textResult(await analyzeGeoDraft(draft, userId, supabase)));

  server.registerResource("press_release_packages", "zeest://press-release-packages", {
    title: "Press-release package information",
    description: "Current package descriptions and prices; informational only. MCP cannot purchase or initiate checkout.",
    mimeType: "application/json",
  }, async (uri) => ({ contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(pressPackages) }] }));

  server.registerResource("public_newsroom_releases", "zeest://newsroom/recent", {
    title: "Recent public newsroom releases",
    description: "Read-only selection of recently published public newsroom releases.",
    mimeType: "application/json",
  }, async (uri) => {
    const { data, error } = await supabase.from("press_release")
      .select("id,title,summary,content,created_at")
      .eq("status", "published").order("created_at", { ascending: false }).limit(10);
    if (error) throw new Error(`Could not read public newsroom: ${error.message}`);
    return { contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(data || []) }] };
  });

  return server;
}

export async function serveMcp(request: Request, userId: string, supabase: Supabase, authInfo: { token: string; clientId: string; scopes: string[]; expiresAt: number }) {
  const server = buildMcpServer(userId, supabase);
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  return transport.handleRequest(request, { authInfo });
}


// import { createClient, type SupabaseClient } from "@supabase/supabase-js";
// import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
// import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
// import { z } from "zod";
// import { pressPackages } from "@/lib/pressPackages";
// import { generatePressRelease, analyzeGeoDraft } from "@/lib/pressReleaseAI";

// export type MCPIdentity = { id: string; email?: string };
// // The source archive has no generated Database type; use an ungenerated client schema here.
// // eslint-disable-next-line @typescript-eslint/no-explicit-any
// type Supabase = SupabaseClient<any, "public", any, any>;

// const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// function decodePayload(token: string): Record<string, unknown> | null {
//   try {
//     const payload = token.split(".")[1];
//     if (!payload) return null;
//     return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
//   } catch {
//     return null;
//   }
// }

// export async function authenticateMcpRequest(request: Request): Promise<{
//   identity: MCPIdentity;
//   supabase: Supabase;
//   authInfo: { token: string; clientId: string; scopes: string[]; expiresAt: number };
// } | null> {
//   const header = request.headers.get("authorization") || "";
//   const match = /^Bearer\s+(.+)$/i.exec(header);
//   if (!match) return null;
//   const token = match[1];
//   const claims = decodePayload(token);
//   if (!claims) return null;
//   const expectedIssuer = `${projectUrl.replace(/\/$/, "")}/auth/v1`;
//   if (
//     claims.iss !== expectedIssuer ||
//     typeof claims.exp !== "number" || claims.exp <= Math.floor(Date.now() / 1000) ||
//     typeof claims.sub !== "string" || !claims.sub ||
//     typeof claims.client_id !== "string" || !claims.client_id
//   ) return null;

//   // Auth server validates signature, token revocation/expiry, and subject.
//   const verifier = createClient(projectUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
//   const { data: { user }, error } = await verifier.auth.getUser(token);
//   if (error || !user || user.id !== claims.sub) return null;

//   const supabase = createClient(projectUrl, anonKey, {
//     auth: { persistSession: false, autoRefreshToken: false },
//     global: { headers: { Authorization: `Bearer ${token}` } },
//   }) as Supabase;
//   return {
//     identity: { id: user.id, email: user.email },
//     supabase,
//     authInfo: {
//       token,
//       clientId: claims.client_id,
//       scopes: typeof claims.scope === "string" ? claims.scope.split(/\s+/).filter(Boolean) : [],
//       expiresAt: claims.exp,
//     },
//   };
// }

// function textResult(value: unknown) {
//   return { content: [{ type: "text" as const, text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] };
// }

// export function buildMcpServer(userId: string, supabase: Supabase) {
//   const server = new McpServer({ name: "zeest-media", version: "1.0.0" });

//   server.registerTool("generate_press_release_draft", {
//     title: "Generate press release draft",
//     description: "Generate a press release with Zeest Media's existing AI writer and save it as a private draft owned by your account. Creates drafts only; it never charges, orders, schedules, or publishes.",
//     inputSchema: {
//       title: z.string().min(4).max(180).describe("Announcement headline/topic"),
//       company: z.string().min(1).max(160).describe("Company name"),
//       tone: z.string().max(80).optional(),
//       quote: z.string().max(1200).optional(),
//     },
//   }, async ({ title, company, tone, quote }) => {
//     const content = await generatePressRelease({ title, company, tone, quote, userId, supabase });
//     const inserted = await supabase.from("press_release").insert({
//       user_id: userId, title, summary: `AI-generated draft for ${company}`, content, package: "299",
//       method: "mcp", status: "draft",
//     }).select("id,title,status,created_at").single();
//     if (inserted.error) throw new Error(`Could not save draft: ${inserted.error.message}`);
//     return textResult({ draft: inserted.data, content });
//   });

//   server.registerTool("save_press_release_draft", {
//     title: "Save press release draft",
//     description: "Save user-provided press-release copy as a private draft. It is not submitted, scheduled, or published; no payment is taken.",
//     inputSchema: {
//       title: z.string().min(1).max(180),
//       content: z.string().min(1).max(50000),
//       summary: z.string().max(1500).optional(),
//     },
//   }, async ({ title, content, summary }) => {
//     const { data, error } = await supabase.from("press_release").insert({
//       user_id: userId, title, summary: summary || null, content, package: "299", method: "mcp", status: "draft",
//     }).select("id,title,status,created_at").single();
//     if (error) throw new Error(`Could not save draft: ${error.message}`);
//     return textResult(data);
//   });

//   server.registerTool("list_my_press_release_drafts", {
//     title: "List my press-release drafts",
//     description: "List only your own saved draft press releases. Read-only; cannot publish or submit anything.",
//     inputSchema: { limit: z.number().int().min(1).max(50).optional() },
//   }, async ({ limit }) => {
//     const { data, error } = await supabase.from("press_release")
//       .select("id,title,summary,status,created_at")
//       .eq("user_id", userId).eq("status", "draft")
//       .order("created_at", { ascending: false }).limit(limit || 20);
//     if (error) throw new Error(`Could not list drafts: ${error.message}`);
//     return textResult(data || []);
//   });

//   server.registerTool("analyze_press_release_draft_geo", {
//     title: "Analyze draft for GEO readiness",
//     description: "Analyze supplied press-release text using Zeest Media's GEO analyzer. This does not change or publish a draft.",
//     inputSchema: { draft: z.string().min(100).max(30000) },
//   }, async ({ draft }) => textResult(await analyzeGeoDraft(draft, userId, supabase)));

//   server.registerResource("press_release_packages", "zeest://press-release-packages", {
//     title: "Press-release package information",
//     description: "Current package descriptions and prices; informational only. MCP cannot purchase or initiate checkout.",
//     mimeType: "application/json",
//   }, async (uri) => ({ contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(pressPackages) }] }));

//   server.registerResource("public_newsroom_releases", "zeest://newsroom/recent", {
//     title: "Recent public newsroom releases",
//     description: "Read-only selection of recently published public newsroom releases.",
//     mimeType: "application/json",
//   }, async (uri) => {
//     const { data, error } = await supabase.from("press_release")
//       .select("id,title,summary,content,created_at")
//       .eq("status", "published").order("created_at", { ascending: false }).limit(10);
//     if (error) throw new Error(`Could not read public newsroom: ${error.message}`);
//     return { contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(data || []) }] };
//   });

//   return server;
// }

// export async function serveMcp(request: Request, userId: string, supabase: Supabase, authInfo: { token: string; clientId: string; scopes: string[]; expiresAt: number }) {
//   const server = buildMcpServer(userId, supabase);
//   const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
//   await server.connect(transport);
//   return transport.handleRequest(request, { authInfo });
// }
