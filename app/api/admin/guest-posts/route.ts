import { createSupabaseAdminClient } from "@/lib/server";
import { NextResponse } from "next/server";

export const GET = async (req: Request) => {
  try {
    const supabase = createSupabaseAdminClient();   // ← Use admin client

    const { data: guestPosts, error } = await supabase
      .from('guest_post_orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: 'Failed to fetch guest posts' }, { status: 500 });
    }

    // Populate users
    const populatedGuestPosts = await Promise.all(
      guestPosts.map(async (order) => {
        const { data: userData, error: userError } = await supabase.auth.admin.getUserById(order.user_id);
        
        if (userError) {
          console.warn(`Failed to fetch user ${order.user_id}:`, userError);
        }

        return {
          ...order,
          user: userData?.user || null,
        };
      })
    );

    return NextResponse.json({ data: populatedGuestPosts }, { status: 200 });

  } catch (error) {
    console.error('Error fetching guest posts:', error);
    return NextResponse.json({ error: 'Failed to fetch guest posts' }, { status: 500 });
  }
};