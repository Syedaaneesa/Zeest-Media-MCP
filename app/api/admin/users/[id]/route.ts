
import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/server";

export const runtime = "nodejs";

const ASSIGNABLE_ROLES = new Set(["super-admin", "sales", "user"]);

export const PATCH = async (
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) => {
  try {
    await getAdminClient();
  } catch {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const { id } = await context.params;

  let role: string | null;
  try {
    const body = await req.json();
    role = body?.role ?? null;
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body" },
      { status: 400 }
    );
  }

  if (role !== null && !ASSIGNABLE_ROLES.has(role)) {
    return NextResponse.json(
      { success: false, message: "Invalid role" },
      { status: 400 }
    );
  }

  try {
    const supabase = createSupabaseAdminClient();

    const { data: existing, error: fetchError } =
      await supabase.auth.admin.getUserById(id);

    if (fetchError || !existing?.user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const { role: _currentRole, ...restMetadata } =
      existing.user.app_metadata || {};
    const nextAppMetadata = role ? { ...restMetadata, role } : restMetadata;
    console.log(nextAppMetadata, role);
    

    const { data, error } = await supabase.auth.admin.updateUserById(id, {
      app_metadata: nextAppMetadata,
    });

    if (error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: data.user });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to update role" },
      { status: 500 }
    );
  }
};
