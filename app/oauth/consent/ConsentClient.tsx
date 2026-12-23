"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase";

type AuthDetails = { authorization_id?: string; client?: { name?: string; uri?: string }; scope?: string; redirect_uri?: string; redirect_url?: string };

export default function ConsentClient() {
  const params = useSearchParams();
  const authorizationId = params.get("authorization_id");
  const [details, setDetails] = useState<AuthDetails | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!authorizationId) { setError("This authorization request is missing its authorization ID."); return; }
      const supabase = getSupabaseBrowserClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        const redirect = `/oauth/consent?authorization_id=${encodeURIComponent(authorizationId)}`;
        window.location.replace(`/auth/login?redirect=${encodeURIComponent(redirect)}`);
        return;
      }
      const { data, error: authError } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
      if (!active) return;
      if (authError || !data) { setError(authError?.message || "The authorization request is invalid or expired."); return; }
      setDetails(data as AuthDetails);
    }
    void load();
    return () => { active = false; };
  }, [authorizationId]);

  async function decide(decision: "approve" | "deny") {
    if (!authorizationId) return;
    setBusy(true); setError("");
    const supabase = getSupabaseBrowserClient();
    const result = decision === "approve"
      ? await supabase.auth.oauth.approveAuthorization(authorizationId)
      : await supabase.auth.oauth.denyAuthorization(authorizationId);
    if (result.error) { setError(result.error.message); setBusy(false); return; }
    const destination = result.data?.redirect_url;
    if (!destination) { setError("Supabase did not return the OAuth client destination."); setBusy(false); return; }
    window.location.assign(destination);
  }

  return <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900">
    <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Zeest Media connection</p>
      <h1 className="mt-2 text-3xl font-bold">Review access request</h1>
      {!details && !error && <p className="mt-5 text-slate-600">Checking your sign-in and authorization request…</p>}
      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-4 text-red-800">{error}</p>}
      {details && <>
        <p className="mt-4 text-slate-700"><strong>{details.client?.name || "An MCP client"}</strong> is requesting access to your Zeest Media account.</p>
        {details.scope && <div className="mt-5"><h2 className="font-semibold">Requested scopes</h2><ul className="mt-2 list-inside list-disc text-slate-700">{details.scope.split(/\s+/).filter(Boolean).map((scope) => <li key={scope}>{scope}</li>)}</ul></div>}
        <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <h2 className="font-semibold">What this MCP connection can do</h2>
          <p className="mt-1 text-sm text-slate-700">It can create and read your press-release drafts and run permitted analysis. It cannot charge you, start checkout, place distribution orders, schedule, or publish releases.</p>
          <p className="mt-2 text-sm text-slate-700"><strong>Returning to your MCP client may not automatically resume the prompt you started.</strong> If it does not continue, return to that client and retry the prompt after connecting.</p>
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <button disabled={busy} onClick={() => void decide("approve")} className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white disabled:opacity-60">{busy ? "Working…" : "Approve access"}</button>
          <button disabled={busy} onClick={() => void decide("deny")} className="rounded-lg border border-slate-300 px-5 py-3 font-semibold disabled:opacity-60">Deny</button>
        </div>
      </>}
    </section>
  </main>;
}
