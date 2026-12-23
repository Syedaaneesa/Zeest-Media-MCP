import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createSupabaseServerClient } from "@/lib/server";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[char];
  });
}

function normalizeNewsroomUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    const hostname = url.hostname.toLowerCase().replace(/^www\./, "");
    const pathname = url.pathname.replace(/\/+$/, "");
    return `${hostname}${pathname}`.toLowerCase();
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    const role = user?.app_metadata?.role;
    if (authError || !user || (role !== "super-admin" && role !== "sales")) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const wpPrUrl = typeof body.wpPrUrl === "string" ? body.wpPrUrl.trim() : "";
    const slug = typeof body.slug === "string" ? body.slug.trim() : "";

    if (!wpPrUrl || !slug) {
      return NextResponse.json(
        { success: false, message: "WordPress newsroom URL and report slug are required" },
        { status: 400 }
      );
    }

    try {
      const parsed = new URL(wpPrUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("Invalid protocol");
    } catch {
      return NextResponse.json({ success: false, message: "Invalid WordPress newsroom URL" }, { status: 400 });
    }

    const { data: matchingReleases, error: lookupError } = await supabase
      .from("press_release")
      .select("id, title, contact_name, contact_email, wp_pr_url")
      .not("wp_pr_url", "is", null);

    if (lookupError) {
      return NextResponse.json(
        { success: false, message: "Could not match the WordPress URL to a press release", error: lookupError.message },
        { status: 500 }
      );
    }
    const normalizedRequestedUrl = normalizeNewsroomUrl(wpPrUrl);
    const matches = (matchingReleases || []).filter(
      (release) => typeof release.wp_pr_url === "string" &&
        normalizeNewsroomUrl(release.wp_pr_url) === normalizedRequestedUrl
    );
    if (matches.length > 1) {
      return NextResponse.json(
        { success: false, message: "More than one press release matches this newsroom URL; resolve the duplicate link before sending" },
        { status: 409 }
      );
    }
    const pressRelease = matches[0];
    if (!pressRelease) {
      return NextResponse.json(
        { success: false, message: "No press release is linked to this wp_pr_url" },
        { status: 404 }
      );
    }
    if (!pressRelease.contact_email) {
      return NextResponse.json(
        { success: false, message: "The matched press release has no publisher email address" },
        { status: 422 }
      );
    }

    const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "https://zeestmedia.com").replace(/\/+$/, "");
    const report = new URL(
      `/dashboard/press-report/${encodeURIComponent(slug)}/`,
      `${baseUrl}/`
    );
    report.searchParams.set("press-id", String(pressRelease.id));
    const reportUrl = report.toString();

    // Persist first so the link works when the recipient opens the message.
    const { data: updatedRelease, error: updateError } = await supabase
      .from("press_release")
      .update({ report: reportUrl })
      .eq("id", pressRelease.id)
      .select("id, report")
      .maybeSingle();

    if (updateError || !updatedRelease) {
      return NextResponse.json(
        { success: false, message: "Could not attach the report to the press release", error: updateError?.message },
        { status: 500 }
      );
    }

    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const title = escapeHtml(pressRelease.title || "Your press release");
      const name = escapeHtml(pressRelease.contact_name || "there");
      await resend.emails.send({
        from: "Zeest Media <info@zeestmedia.com>",
        to: [pressRelease.contact_email],
        subject: `Your distribution report is ready: ${pressRelease.title || "Press Release"}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#1f2937;line-height:1.6">
            <div style="background:#111A3A;color:#fff;padding:22px;text-align:center;border-radius:10px 10px 0 0">
              <h2 style="margin:0">Your report is ready</h2>
            </div>
            <div style="padding:24px;border:1px solid #eee;border-top:0;border-radius:0 0 10px 10px">
              <p>Hi ${name},</p>
              <p>Your distribution report for <strong>${title}</strong> is ready.</p>
              <p><a href="${reportUrl}" style="display:inline-block;background:#D34586;color:#fff;text-decoration:none;padding:12px 18px;border-radius:7px">View your report</a></p>
              <p>If the button does not work, use this link:</p>
              <p><a href="${reportUrl}">${reportUrl}</a></p>
              <p>Best regards,<br/><strong>Zeest Media Team</strong></p>
            </div>
          </div>
        `,
      });
    } catch (emailError: unknown) {
      // Keep the report attached, but tell the caller that mail delivery failed
      // so an administrator can retry sending without regenerating the report.
      return NextResponse.json(
        {
          success: true,
          emailSent: false,
          reportUrl,
          message: "Report was attached, but email delivery failed",
          error: emailError instanceof Error ? emailError.message : "Email send failed",
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ success: true, emailSent: true, reportUrl });
  } catch (error: unknown) {
    console.error("Report send failed:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Could not send report to client",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
