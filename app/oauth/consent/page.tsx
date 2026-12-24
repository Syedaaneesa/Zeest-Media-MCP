import { Suspense } from "react";
import ConsentClient from "./ConsentClient";

export default function OAuthConsentPage() {
  return <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-[#f8faff] px-4 text-sm text-slate-500">Preparing your secure Zeest Media connection…</main>}><ConsentClient /></Suspense>;
}
