# Zeest Media remote MCP OAuth setup

This application implements the OAuth consent UI and MCP resource server. OAuth authorization-code issuance and PKCE remain the responsibility of Supabase Auth; do not create API-key credentials for MCP clients.

## Supabase configuration

1. Enable the Supabase Auth OAuth Server feature for the project and configure its authorization UI path as the deployed application's `/oauth/consent` URL.
2. Register the MCP clients in Supabase OAuth Server (or enable dynamic client registration only if desired for the project). Configure allowed redirect URIs, public-client/PKCE requirements, and granted scopes in Supabase Auth. Use the authorization-code flow with PKCE; do not enable implicit or password grants for MCP.
3. Configure the existing Google OAuth provider and its Supabase callback as usual. The app redirects Google sign-in through `/api/auth/callback`, which exchanges the PKCE code and returns to the full local consent URL including `authorization_id`.
4. Confirm Supabase access tokens for OAuth clients contain `iss`, `exp`, `sub`, and `client_id`. The MCP route requires all four, checks the issuer against `NEXT_PUBLIC_SUPABASE_URL/auth/v1`, and calls Supabase Auth `getUser(token)` before accepting the subject.

## Environment

Required existing app variables include `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `CLOUDFLARE_ACCOUNT`, and `CLOUDFLARE_AUTH_TOKEN`. MCP generation and GEO tools use the existing Cloudflare AI integration and `ai_press_release_usage` weekly quota table.

Set `MCP_ALLOWED_ORIGINS` to an explicit comma-separated list of browser-client origins, for example:

```text
MCP_ALLOWED_ORIGINS=https://approved-client.example,https://another-approved-client.example
```

Leave it unset if only native clients without browser CORS are expected. Browser requests with an `Origin` header are denied unless that exact origin is allowlisted; wildcard CORS is never used.

## Endpoints

- Consent UI: `/oauth/consent?authorization_id=…`
- MCP Streamable HTTP endpoint: `/api/mcp` (stateless; MCP SDK Web Standard transport)
- Protected Resource Metadata: `/.well-known/oauth-protected-resource/api/mcp`
- A root protected-resource metadata endpoint is also provided at `/.well-known/oauth-protected-resource`.

The MCP bearer challenge points to the path-specific metadata URL. The MCP endpoint accepts Supabase OAuth access tokens only after issuer/expiry/subject/client-id checks and Auth-server validation.

## MCP surface and safety

MCP can generate and save a draft, save user-provided copy as a draft, list the authenticated user's drafts, run GEO analysis on supplied text, and read public package/newsroom resources. Draft inserts set `user_id` only from the verified bearer subject and set `status` to `draft`; list queries filter by that same subject. MCP exposes no payment, checkout, order submission, scheduling, publication, or administration operation. No database migration was introduced because the implementation uses the existing `press_release` and `ai_press_release_usage` fields already used by the application.

Returning from consent to an MCP client does not promise that its interrupted prompt will resume. If the client does not resume automatically, the user should retry the prompt in that client after connecting.

## Validation before production

Verify the Supabase authorization UI URL and OAuth Server availability in the project dashboard, test a public-client PKCE flow from at least one MCP client, check denied/expired authorization requests, and verify that a caller cannot read another user's drafts. Confirm the app deployment includes the AI provider environment variables, and set the production browser-origin allowlist before enabling browser-based MCP clients.
