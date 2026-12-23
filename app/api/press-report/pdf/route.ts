// Public counterpart to /api/admin/press-report/pdf - no admin auth, so a
// press release's public page can let any visitor download the same PDF the
// admin generates. It only ever reads an already-saved report; it can't
// create or modify one, so it's safe to leave unauthenticated.
import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { computeVisibleStats } from "@/lib/reportTypes";
import { buildReportPdfDocument } from "@/lib/reportPdfDocument";
import { readStoredReport, safeReportSlug } from "@/lib/reportStorage";
import { createSupabaseServerClient } from "@/lib/server";

export const runtime = "nodejs";

export const GET = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const pressId = searchParams.get("press-id");
  // The public report preview page embeds this same PDF in an <iframe> - an
  // "attachment" disposition would force a download instead of rendering
  // inline there, so that page requests ?mode=inline while every other
  // caller (the admin builder, the "Export PDF" link) keeps the download.
  const inline = searchParams.get("mode") === "inline";

  if (!slug) {
    return NextResponse.json(
      { success: false, message: "Missing slug" },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  const role = user?.app_metadata?.role;
  const isReportStaff = role === "super-admin" || role === "sales";
  if (authError || !user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }
  if (!isReportStaff) {
    if (!pressId) {
      return NextResponse.json({ success: false, message: "Missing press release id" }, { status: 400 });
    }
    const { data: release, error } = await supabase
      .from("press_release")
      .select("report")
      .eq("id", pressId)
      .eq("user_id", user.id)
      .maybeSingle();
    const expectedPath = `/dashboard/press-report/${encodeURIComponent(slug)}`.replace(/\/+$/, "");
    let reportPath = "";
    try {
      reportPath = release?.report
        ? new URL(release.report, "https://zeestmedia.com").pathname.replace(/\/+$/, "")
        : "";
    } catch {}
    if (error || !release || reportPath !== expectedPath) {
      return NextResponse.json({ success: false, message: "You are not authorized to access this report" }, { status: 403 });
    }
  }

  const stored = await readStoredReport(slug);

  if (!stored || !stored.rows?.length) {
    return NextResponse.json(
      { success: false, message: "No saved report found for this press release" },
      { status: 404 }
    );
  }

  try {
    const visibleStats = computeVisibleStats(stored.rows);
    const document = await buildReportPdfDocument(
      stored.settings,
      stored.rows,
      visibleStats
    );
    const pdfBuffer = await renderToBuffer(document);

    return new NextResponse(Buffer.from(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${safeReportSlug(
          slug
        )}-press-release-report.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error: any) {
    console.error("Public PDF generation failed:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to generate PDF" },
      { status: 500 }
    );
  }
};
