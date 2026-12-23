import { Suspense } from "react";
import ConsentClient from "./ConsentClient";

export default function OAuthConsentPage() {
  return <Suspense fallback={<main className="min-h-screen p-10 text-center">Loading authorization request…</main>}><ConsentClient /></Suspense>;
}
