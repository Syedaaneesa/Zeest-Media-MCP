// Public, unauthenticated Excel/CSV export for a saved press-release report -
// same idea as the sibling PDF route. When the admin's original upload was
// kept (sourceFileUrl), that exact file is what gets served, so the visitor
// downloads the same spreadsheet the admin uploaded, not a regenerated one.
// Reports saved before that tracking existed (or where the upload never
// completed) have no sourceFileUrl, so this falls back to building a fresh
// .xlsx from the saved outlet rows, rather than hiding the download entirely.
import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { readStoredReport, safeReportSlug } from "@/lib/reportStorage";
import { createSupabaseServerClient } from "@/lib/server";

export const runtime = "nodejs";

export const GET = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const pressId = searchParams.get("press-id");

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

  if (stored.sourceFileUrl) {
    return NextResponse.redirect(new URL(stored.sourceFileUrl, req.url));
  }

  try {
    // An outlet with no date of its own is treated as published on the
    // report's overall date, same as the PDF/preview ("Published On ...")
    // - a real fallback value, not a fabricated one. The stat columns,
    // though, are left exactly as stored: genuinely blank when the admin
    // never provided them, rather than the PDF's display-only estimates.
    const sheetRows = stored.rows.map((row) => ({
      "Outlet Name": row.outletName,
      "Article URL": row.url,
      "Published Date": row.publishedDate || stored.settings.publishedDate || "",
      "Potential Views": row.potentialViews ?? "",
      "Domain Authority": row.domainAuthority ?? "",
      "Global Rank": row.globalRank || "",
      "Top Country": row.topCountry || "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(sheetRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Outlets");

    const buffer = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
    }) as Buffer;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${safeReportSlug(
          slug
        )}-outlets.xlsx"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error: any) {
    console.error("Excel export failed:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to generate Excel file" },
      { status: 500 }
    );
  }
};
