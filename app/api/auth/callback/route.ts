import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/server";

function safeLocalTarget(value: string | null, origin: string) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/dashboard";
  try {
    const parsed = new URL(value, origin);
    if (parsed.origin !== origin || parsed.username || parsed.password) return "/dashboard";
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/dashboard";
  }
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const target = safeLocalTarget(requestUrl.searchParams.get("redirect"), requestUrl.origin);

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      const login = new URL("/auth/login", requestUrl.origin);
      login.searchParams.set("redirect", target);
      login.searchParams.set("auth_error", "oauth_callback_failed");
      return NextResponse.redirect(login);
    }
  }

  return NextResponse.redirect(new URL(target, requestUrl.origin));
}
