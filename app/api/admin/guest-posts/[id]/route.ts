import { createSupabaseServerClient } from "@/lib/server";
import { NextResponse } from "next/server";

export const PATCH = async (request: Request, context: { params: Promise<{ id: string }> }) => {

    const supabase = await createSupabaseServerClient();
    try {
        const { id } = await context.params;
        
        const { status } = await request.json();

        const { data, error } = await supabase
            .from("guest_post_orders")
            .update({ status })
            .eq("id", id)
            .select("*")
            .single();

        if (error) {
            return NextResponse.json(
                { success: false, message: "Failed to update guest post", error: error.message },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: "An error occurred while updating the guest post", error: error.message },
            { status: 500 }
        );
    }
};



export const DELETE = async (request: Request, context: { params: Promise<{ id: string }> }) => {

    const supabase = await createSupabaseServerClient();
    try {
        const { id } = await context.params;
        const { error } = await supabase
            .from("guest_post_orders")
            .delete()
            .eq("id", id);
            
        if (error) {
            return NextResponse.json(
                { success: false, message: "Failed to delete guest post", error: error.message },
                { status: 500 }
            );
        }
        return NextResponse.json({ success: true, message: "Guest post deleted successfully" });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, message: "An error occurred while deleting the guest post", error: error.message },
            { status: 500 }
        );
    }
};