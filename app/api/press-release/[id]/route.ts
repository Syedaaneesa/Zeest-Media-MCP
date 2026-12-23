import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/server";
import { NextResponse } from "next/server";

export const GET = async (
  request: Request,
  context: { params: Promise<{ id: string }> }
) => {
  const supabase = await createSupabaseServerClient();

  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Missing press release id" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("press_release")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to fetch press release",
          error: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: "An error occurred while fetching the press release",
        error: error.message,
      },
      { status: 500 }
    );
  }
};

export const PATCH = async (
  request: Request,
  context: { params: Promise<{ id: string }> }
) => {
  const supabase = await createSupabaseServerClient();

  try {
    const { id } = await context.params;
    const body = await request.json();

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Missing press release id" },
        { status: 400 }
      );
    }

    // Report links are updated independently from payment fields.
    if (Object.prototype.hasOwnProperty.call(body, "report")) {
      const report = body.report;

      if (report !== null && typeof report !== "string") {
        return NextResponse.json(
          { success: false, message: "Report must be a URL string or null" },
          { status: 400 }
        );
      }

      if (typeof report === "string" && report.trim()) {
        try {
          const parsedUrl = new URL(report.trim());
          if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
            throw new Error("Unsupported URL protocol");
          }
        } catch {
          return NextResponse.json(
            {
              success: false,
              message: "Report must be a valid http or https URL",
            },
            { status: 400 }
          );
        }
      }

      const { data, error } = await supabase
        .from("press_release")
        .update({ report: typeof report === "string" ? report.trim() || null : null })
        .eq("id", id)
        .select("*")
        .maybeSingle();

      if (error) {
        return NextResponse.json(
          {
            success: false,
            message: "Failed to update press release report",
            error: error.message,
          },
          { status: 500 }
        );
      }

      if (!data) {
        return NextResponse.json(
          { success: false, message: "Press release not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, data });
    }

    const { paid, paid_amount, paypalOrderId, paypalCaptureId, status, coupon } = body;

    if (typeof paid !== "boolean") {
      return NextResponse.json(
        { success: false, message: "Missing or invalid paid value" },
        { status: 400 }
      );
    }

    // A non-paid update must not consume coupon usage.
    if (!paid) {
      const { data, error } = await supabase
        .from("press_release")
        .update({
          paid: false,
          paid_amount,
          paypal_order_id: paypalOrderId ?? null,
          paypal_capture_id: paypalCaptureId ?? null,
          status: status ?? null,
          coupon: coupon ? String(coupon).trim().toLowerCase() : null,
        })
        .eq("id", id)
        .select("*")
        .maybeSingle();

      if (error) {
        return NextResponse.json(
          {
            success: false,
            message: "Failed to update press release payment",
            error: error.message,
          },
          { status: 500 }
        );
      }

      if (!data) {
        return NextResponse.json(
          { success: false, message: "Press release not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, data });
    }

    // Use the service-role client only on the server for payment finalization.
    const adminSupabase = createSupabaseAdminClient();
    const normalizedCoupon = coupon
      ? String(coupon).trim().toLowerCase()
      : null;

    // Check whether the order was already finalized, to avoid recounting a retry.
    const { data: currentOrder, error: orderFetchError } = await adminSupabase
      .from("press_release")
      .select("id, paid")
      .eq("id", id)
      .maybeSingle();

    if (orderFetchError) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to fetch press release",
          error: orderFetchError.message,
        },
        { status: 500 }
      );
    }

    if (!currentOrder) {
      return NextResponse.json(
        { success: false, message: "Press release not found" },
        { status: 404 }
      );
    }

    if (currentOrder.paid) {
      const { data, error } = await adminSupabase
        .from("press_release")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        return NextResponse.json(
          {
            success: false,
            message: "Failed to fetch completed press release",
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
        couponData.applies_to !== "press_release"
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

    // Conditional update: only one callback can transition this order from
    // unpaid to paid. A repeated callback will not reach the coupon increment.
    const { data: updatedOrder, error: paymentUpdateError } = await adminSupabase
      .from("press_release")
      .update({
        paid: true,
        paid_amount,
        paypal_order_id: paypalOrderId ?? null,
        paypal_capture_id: paypalCaptureId ?? null,
        status: status ?? null,
        coupon: normalizedCoupon,
      })
      .eq("id", id)
      .eq("paid", false)
      .select("*")
      .maybeSingle();

    if (paymentUpdateError) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to update press release payment",
          error: paymentUpdateError.message,
        },
        { status: 500 }
      );
    }

    if (!updatedOrder) {
      const { data: latestOrder } = await adminSupabase
        .from("press_release")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (latestOrder?.paid) {
        return NextResponse.json({
          success: true,
          data: latestOrder,
          alreadyFinalized: true,
        });
      }

      return NextResponse.json(
        { success: false, message: "Press release was not finalized" },
        { status: 409 }
      );
    }

    // Directly update the existing coupons.used_count field after payment.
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
        message: "An error occurred while updating the press release",
        error: error.message,
      },
      { status: 500 }
    );
  }
};

