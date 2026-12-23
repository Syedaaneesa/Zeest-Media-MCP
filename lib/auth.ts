import { createSupabaseServerClient } from "@/lib/server";

async function getClientForRoles(allowedRoles: string[]) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !allowedRoles.includes(user.app_metadata?.role)) {
    throw new Error("Unauthorized");
  }

  return supabase;
}

// Full admin access - coupons, guest posts, user/role management, and
// general press release moderation. Kept super-admin only.
export async function getAdminClient() {
  return getClientForRoles(["super-admin"]);
}

// Press-release report generation/editing only. A super-admin can assign
// the "sales" role to their sales team so they can build and edit reports
// without getting the rest of /admin (users, coupons, guest posts, etc).
export async function getReportEditorClient() {
  return getClientForRoles(["super-admin", "sales"]);
}