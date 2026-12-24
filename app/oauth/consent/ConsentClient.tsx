"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { ArrowRight, Check, ExternalLink, Loader2, ShieldCheck, Sparkles } from "lucide-react";

type AuthDetails = {
  authorization_id?: string;
  client?: { name?: string; uri?: string; logo_uri?: string };
  scope?: string;
  redirect_uri?: string;
  redirect_url?: string;
};

const scopeLabels: Record<string, string> = {
  openid: "Verify your identity",
  email: "View your email address",
  profile: "View your basic profile",
};

function initials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "AI";
}

export default function ConsentClient() {
  const params = useSearchParams();
  const authorizationId = params.get("authorization_id");
  const [details, setDetails] = useState<AuthDetails | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [clientLogoFailed, setClientLogoFailed] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!authorizationId) {
        setError("This authorization request is missing its authorization ID.");
        return;
      }

      const supabase = getSupabaseBrowserClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        const redirect = `/oauth/consent?authorization_id=${encodeURIComponent(authorizationId)}`;
        window.location.replace(`/auth/login?redirect=${encodeURIComponent(redirect)}`);
        return;
      }

      const { data, error: authError } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
      if (!active) return;
      if (authError || !data) {
        setError(authError?.message || "The authorization request is invalid or expired.");
        return;
      }

      // Supabase returns a completed authorization with redirect_url instead of
      // authorization_id when this client has already been granted access.
      // Do not render an Approve button for a request that is no longer pending.
      if (!("authorization_id" in data)) {
        if (typeof data.redirect_url === "string" && data.redirect_url) {
          window.location.replace(data.redirect_url);
        } else {
          setError("This connection has already been handled. Return to your AI client and try again.");
        }
        return;
      }
      setDetails(data as AuthDetails);
    }

    void load();
    return () => { active = false; };
  }, [authorizationId]);

  async function decide(decision: "approve" | "deny") {
    if (!authorizationId) return;
    setBusy(true);
    setError("");
    const supabase = getSupabaseBrowserClient();
    const result = decision === "approve"
      ? await supabase.auth.oauth.approveAuthorization(authorizationId)
      : await supabase.auth.oauth.denyAuthorization(authorizationId);

    if (result.error) {
      setError(result.error.message);
      setBusy(false);
      return;
    }

    const destination = result.data?.redirect_url;
    if (!destination) {
      setError("Supabase did not return the AI client destination.");
      setBusy(false);
      return;
    }
    window.location.assign(destination);
  }

  const clientName = details?.client?.name || "Your AI assistant";
  const scopes = useMemo(() => details?.scope?.split(/\s+/).filter(Boolean) || [], [details?.scope]);
  const clientLogo = details?.client?.logo_uri;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f8faff] px-4 py-10 text-[#0B163F] sm:py-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_50%_-20%,rgba(211,69,134,0.18),transparent_62%),linear-gradient(180deg,#eef4ff_0%,#f8faff_82%)]" />
      <div className="relative mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-[#0B163F] shadow-lg shadow-[#0B163F]/15">
            <img src="/favicon.ico" alt="Zeest Media" className="h-7 w-7 object-contain" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-[0.16em] text-[#0B163F]">ZEEST MEDIA</p>
            <p className="text-xs text-slate-500">Secure MCP connection</p>
          </div>
        </div>

        <section className="overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-[0_24px_70px_rgba(11,22,63,0.12)]">
          <div className="border-b border-slate-100 px-6 pb-7 pt-8 sm:px-10 sm:pt-10">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#D34586]/15 bg-[#fff3f8] text-xl font-bold text-[#D34586]">
                {clientLogo && !clientLogoFailed ? (
                  <img src={clientLogo} alt="" className="h-full w-full object-contain p-2" onError={() => setClientLogoFailed(true)} />
                ) : (
                  initials(clientName)
                )}
              </div>
              <div className="min-w-0">
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#D34586]">Connection request</p>
                <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">Connect {clientName}</h1>
                <p className="mt-1 text-sm text-slate-500">Review access before returning to your AI assistant.</p>
              </div>
            </div>
          </div>

          {!details && !error && (
            <div className="flex items-center gap-3 px-6 py-12 text-slate-600 sm:px-10">
              <Loader2 className="h-5 w-5 animate-spin text-[#D34586]" />
              <span>Preparing your secure connection…</span>
            </div>
          )}

          {error && (
            <div role="alert" className="m-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800 sm:m-10">
              {error}
            </div>
          )}

          {details && (
            <div className="px-6 py-7 sm:px-10 sm:py-9">
              <div className="rounded-2xl border border-[#0B163F]/10 bg-[#f8faff] p-5 sm:p-6">
                <div className="flex gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0B163F]" />
                  <div>
                    <h2 className="font-semibold">You’re in control</h2>
                    <p className="mt-1 text-sm leading-6 text-slate-600">This connection lets {clientName} work with your Zeest Media account using only the permissions you approve.</p>
                  </div>
                </div>
              </div>

              <div className="mt-7">
                <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">Requested access</h2>
                <ul className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200">
                  {(scopes.length ? scopes : ["MCP account access"]).map((scope) => (
                    <li key={scope} className="flex items-center gap-3 px-4 py-3.5 text-sm text-slate-700">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#eaf8f1] text-[#16845a]"><Check className="h-3.5 w-3.5" /></span>
                      {scopeLabels[scope] || scope}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 rounded-2xl border border-[#D34586]/20 bg-[#fff7fb] p-5">
                <div className="flex gap-3">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#D34586]" />
                  <div>
                    <h2 className="font-semibold text-[#0B163F]">What you can do with this connection</h2>
                    <p className="mt-1 text-sm leading-6 text-slate-600">Create and read private press-release drafts and run permitted analysis. It cannot charge you, place orders, schedule, or publish releases.</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button disabled={busy} onClick={() => void decide("deny")} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60">Cancel</button>
                <button disabled={busy} onClick={() => void decide("approve")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D34586] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#D34586]/20 transition hover:bg-[#b93673] disabled:opacity-60">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Approve & return to {clientName}<ArrowRight className="h-4 w-4" /></>}
                </button>
              </div>
              <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-slate-400"><ExternalLink className="h-3 w-3" /> You’ll be returned to your AI assistant automatically.</p>
            </div>
          )}
        </section>
        <p className="mt-6 text-center text-xs text-slate-400">Only approve connections you recognize. You can revoke access from your account settings.</p>
      </div>
    </main>
  );
}
