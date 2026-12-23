import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/server";

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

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

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const body = await req.json();
    const { user_id, websites, total } = body;

    if (!user_id || !websites || websites.length === 0) {
      return NextResponse.json({ message: "Invalid data" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("guest_post_orders")
      .insert([
        {
          user_id,
          websites,
          paid: false,
          total,
          status: "pending",
        },
      ])
      .select()
      .single();

    if (error) {
      console.error(error);
      return NextResponse.json({ message: "DB error" }, { status: 500 });
    }

    return NextResponse.json(
      { message: "Order created", data },
      { status: 201 }
    );
  } catch (error: any) {
    console.error(error);
    return NextResponse.json(
      { message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}

export const PATCH = async (req: Request) => {
  try {
    const { orderId, paid, paid_amount, captureId, paypalOrderId, coupon, status } =
      await req.json();

    if (!orderId || paid !== true) {
      return NextResponse.json(
        { success: false, message: "Missing guest post id or successful payment" },
        { status: 400 }
      );
    }

    // Use the service-role client on the server for payment completion and the
    // coupon counter update. Keep the service-role key out of browser code.
    const adminSupabase = createSupabaseAdminClient();
    const normalizedCoupon = coupon
      ? String(coupon).trim().toLowerCase()
      : null;

    const { data: currentOrder, error: orderFetchError } = await adminSupabase
      .from("guest_post_orders")
      .select("id, paid")
      .eq("id", orderId)
      .maybeSingle();

    if (orderFetchError) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to fetch guest post order",
          error: orderFetchError.message,
        },
        { status: 500 }
      );
    }

    if (!currentOrder) {
      return NextResponse.json(
        { success: false, message: "Guest post order not found" },
        { status: 404 }
      );
    }

    // Replayed payment callbacks must not increase the counter a second time.
    if (currentOrder.paid) {
      const { data, error } = await adminSupabase
        .from("guest_post_orders")
        .select("*")
        .eq("id", orderId)
        .single();

      if (error) {
        return NextResponse.json(
          {
            success: false,
            message: "Failed to fetch completed guest post order",
            error: error.message,
          },
          { status: 500 }
        );
      }

      return NextResponse.json({ success: true, data, alreadyFinalized: true });
    }

    let couponRecord: { id: string; used_count: number | null } | null = null;

    if (normalizedCoupon) {
      const { data: couponData, error: couponFetchError } = await adminSupabase
        .from("coupons")
        .select("id, used_count, max_uses, is_active, valid_from, valid_until, applies_to")
        .eq("code", normalizedCoupon)
        .maybeSingle();

      if (couponFetchError || !couponData) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid coupon",
            error: couponFetchError?.message,
          },
          { status: 404 }
        );
      }

      const now = new Date();

      if (!couponData.is_active) {
        return NextResponse.json(
          { success: false, message: "Coupon inactive" },
          { status: 400 }
        );
      }
      if (couponData.valid_from && new Date(couponData.valid_from) > now) {
        return NextResponse.json(
          { success: false, message: "Coupon not started yet" },
          { status: 400 }
        );
      }
      if (couponData.valid_until && new Date(couponData.valid_until) < now) {
        return NextResponse.json(
          { success: false, message: "Coupon expired" },
          { status: 400 }
        );
      }
      if (
        couponData.applies_to !== "both" &&
        couponData.applies_to !== "guest_post"
      ) {
        return NextResponse.json(
          { success: false, message: "Coupon not valid for this service" },
          { status: 400 }
        );
      }
      if (
        couponData.max_uses != null &&
        (couponData.used_count ?? 0) >= couponData.max_uses
      ) {
        return NextResponse.json(
          { success: false, message: "Coupon usage limit reached" },
          { status: 400 }
        );
      }

      couponRecord = {
        id: couponData.id,
        used_count: couponData.used_count,
      };
    }

    // Only one callback can change this order from unpaid to paid.
    const { data: updatedOrder, error: paymentUpdateError } = await adminSupabase
      .from("guest_post_orders")
      .update({
        paid: true,
        paid_amount,
        paypal_order_id: paypalOrderId ?? null,
        capture_id: captureId ?? null,
        status: status ?? "pending",
        coupon: normalizedCoupon,
      })
      .eq("id", orderId)
      .eq("paid", false)
      .select("*")
      .maybeSingle();

    if (paymentUpdateError) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to update guest post payment",
          error: paymentUpdateError.message,
        },
        { status: 500 }
      );
    }

    if (!updatedOrder) {
      const { data: latestOrder } = await adminSupabase
        .from("guest_post_orders")
        .select("*")
        .eq("id", orderId)
        .maybeSingle();

      if (latestOrder?.paid) {
        return NextResponse.json({
          success: true,
          data: latestOrder,
          alreadyFinalized: true,
        });
      }

      return NextResponse.json(
        { success: false, message: "Guest post payment was not finalized" },
        { status: 409 }
      );
    }

    // Directly increment the existing coupons.used_count column after payment.
    if (couponRecord) {
      const { error: couponUpdateError } = await adminSupabase
        .from("coupons")
        .update({ used_count: (couponRecord.used_count ?? 0) + 1 })
        .eq("id", couponRecord.id);

      if (couponUpdateError) {
        return NextResponse.json(
          {
            success: false,
            message: "Payment was finalized, but coupon usage count could not be updated",
            error: couponUpdateError.message,
            order: updatedOrder,
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true, data: updatedOrder });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: "An error occurred while updating the guest post payment",
        error: error.message,
      },
      { status: 500 }
    );
  }
};


// import { NextResponse } from "next/server";
// import { createSupabaseServerClient } from "@/lib/server";


// export async function GET(
//     request: Request
// ) {
//     const supabase = await createSupabaseServerClient();

//     try {

//         const { searchParams } = new URL(request.url);

//         const id = searchParams.get("id");
        
//         if (!id) {
//             return NextResponse.json(
//                 { success: false, message: "Missing order id" },
//                 { status: 400 }
//             );
//         }

//         const { data, error } = await supabase
//             .from("guest_post_orders")
//             .select("*")
//             .eq("id", id)
//             .single();

//         if (error) {
//             return NextResponse.json(
//                 { success: false, message: "Failed to fetch order", error: error.message },
//                 { status: 500 }
//             );
//         }

//         return NextResponse.json({ success: true, data });
//     } catch (error: any) {
//         return NextResponse.json(
//             {
//                 success: false,
//                 message: "An error occurred while fetching the order",
//                 error: error.message,
//             },
//             { status: 500 }
//         );
//     }
// }

// export async function POST(req: Request) {
//     try {
//         const supabase = await createSupabaseServerClient()
//         const body = await req.json();

//         const { user_id, websites, total } = body;

//         if (!user_id || !websites || websites.length === 0) {
//             return NextResponse.json(
//                 { message: "Invalid data" },
//                 { status: 400 }
//             );
//         }

//         const { data, error } = await supabase
//             .from("guest_post_orders")
//             .insert([
//                 {
//                     user_id,
//                     websites,
//                     paid: false,
//                     total,
//                     status: "pending",
//                 },
//             ])
//             .select()
//             .single();

//         if (error) {
//             console.error(error);
//             return NextResponse.json(
//                 { message: "DB error" },
//                 { status: 500 }
//             );
//         }

//         return NextResponse.json(
//             { message: "Order created", data },
//             { status: 201 }
//         );
//     } catch (error) {
//         console.error(error);
//         return NextResponse.json(
//             { message: "Server error" },
//             { status: 500 }
//         );
//     }
// }


// export const PATCH = async (req: Request) => {

//     const supabase = await createSupabaseServerClient();
//     try {
//         const { orderId, paid, paid_amount, captureId, paypalOrderId, coupon, status } = await req.json()


//         if (!orderId || !paid) {
//             return NextResponse.json(
//                 { success: false, message: "Missing guest post id or paid" },
//                 { status: 400 }
//             );
//         }

//         if (coupon) {
//             const { data: existingCoupon, error } = await supabase
//                 .from("coupons")
//                 .select("*")
//                 .eq("code", coupon.toLowerCase())
//                 .single();

//             if (error || !existingCoupon) {
//                 return NextResponse.json({ success: false, message: "Invalid coupon " + error }, { status: 404 });
//             }
//         }

//         const { data, error } = await supabase
//             .from("guest_post_orders")
//             .update({ paid, paid_amount, paypal_order_id: paypalOrderId?? null, capture_id: captureId?? null, status: status??'pending', coupon: coupon || null })
//             .eq("id", orderId)
//             .select("*")
//             .single();

//         if (error) {
//             return NextResponse.json(
//                 { success: false, message: "Failed to update guest post paid", error: error.message },
//                 { status: 500 }
//             );
//         }

//         return NextResponse.json({ success: true, data });
//     } catch (error: any) {
//         return NextResponse.json(
//             { success: false, message: "An error occurred while updating the guest post paid", error: error.message },
//             { status: 500 }
//         );
//     }
// };