import { createSupabaseServerClient } from "@/lib/server";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = await createSupabaseServerClient();

  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Missing order id" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("guest_post_orders")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      return NextResponse.json(
        { success: false, message: "Failed to fetch order", error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: "An error occurred while fetching the order",
        error: error.message,
      },
      { status: 500 }
    );
  }
}