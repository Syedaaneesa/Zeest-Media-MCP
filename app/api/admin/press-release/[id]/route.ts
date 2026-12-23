import { createSupabaseServerClient } from "@/lib/server";
import { NextResponse } from "next/server";

export const PATCH = async (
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

    const body = await request.json();
    let updates: { status?: string; report?: string | null; wp_pr_url?: string | null };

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
          const parsed = new URL(report.trim());
          if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            throw new Error("Unsupported protocol");
          }
        } catch {
          return NextResponse.json(
            { success: false, message: "Report must be a valid http or https URL" },
            { status: 400 }
          );
        }
      }

      updates = { report: typeof report === "string" ? report.trim() || null : null };
    } else if (
      (typeof body.status === "string" && body.status.trim()) ||
      Object.prototype.hasOwnProperty.call(body, "wp_pr_url")
    ) {
      if (
        typeof body.status === "string" && body.status.trim() === "published" &&
        (typeof body.wp_pr_url !== "string" || !body.wp_pr_url.trim())
      ) {
        return NextResponse.json(
          { success: false, message: "A newsroom URL is required when publishing a press release" },
          { status: 400 }
        );
      }
      // Status and the corresponding WordPress newsroom URL can be persisted
      // together when an admin marks a release as published.
      updates = {};
      if (typeof body.status === "string" && body.status.trim()) {
        updates.status = body.status.trim();
      }
      if (Object.prototype.hasOwnProperty.call(body, "wp_pr_url")) {
        const wpPrUrl = body.wp_pr_url;
        if (wpPrUrl !== null && typeof wpPrUrl !== "string") {
          return NextResponse.json(
            { success: false, message: "wp_pr_url must be a URL string" },
            { status: 400 }
          );
        }
        if (typeof wpPrUrl === "string") {
          try {
            const parsedUrl = new URL(wpPrUrl.trim());
            if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
              throw new Error("Unsupported URL protocol");
            }
          } catch {
            return NextResponse.json(
              { success: false, message: "wp_pr_url must be a valid http or https URL" },
              { status: 400 }
            );
          }
          updates.wp_pr_url = wpPrUrl.trim();
        } else {
          updates.wp_pr_url = null;
        }
      }
    } else {
      return NextResponse.json(
        { success: false, message: "Provide either a valid status or report value" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("press_release")
      .update(updates)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { success: false, message: "Failed to update press release", error: error.message },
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
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: "An error occurred while updating the press release", error: error.message },
      { status: 500 }
    );
  }
};

export const DELETE = async (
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

    const { error } = await supabase
      .from("press_release")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        { success: false, message: "Failed to delete press release", error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: "Press release deleted successfully" });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: "An error occurred while deleting the press release", error: error.message },
      { status: 500 }
    );
  }
};
