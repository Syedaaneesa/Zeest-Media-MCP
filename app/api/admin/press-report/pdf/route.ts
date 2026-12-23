// Generates the press-release report PDF and streams it back.
//
// This is built with @react-pdf/renderer (see lib/reportPdfDocument.tsx)
// rather than a headless browser: it runs as plain Node.js code with no
// Chromium binary and no system shared libraries to install, so it works on
// constrained hosting such as a cPanel Node.js app, not just a full VM.
import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { renderToBuffer } from "@react-pdf/renderer";
import { getReportEditorClient } from "@/lib/auth";
import { computeVisibleStats, StoredReport } from "@/lib/reportTypes";
import { buildReportPdfDocument } from "@/lib/reportPdfDocument";

export const runtime = "nodejs";

const DATA_DIR = path.join(process.cwd(), "data", "press-reports");

function safeSlug(slug: string) {
  return slug.replace(/[^a-zA-Z0-9-_]/g, "");
}

async function readStoredReport(slug: string): Promise<StoredReport | null> {
  try {
    const raw = await fs.readFile(
      path.join(DATA_DIR, `${safeSlug(slug)}.json`),
      "utf-8"
    );
    return JSON.parse(raw) as StoredReport;
  } catch {
    return null;
  }
}

export const GET = async (req: NextRequest) => {
  try {
    await getReportEditorClient();
  } catch {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");

  if (!slug) {
    return NextResponse.json(
      { success: false, message: "Missing slug" },
      { status: 400 }
    );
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
        "Content-Disposition": `attachment; filename="${safeSlug(
          slug
        )}-press-release-report.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error: any) {
    console.error("PDF generation failed:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to generate PDF" },
      { status: 500 }
    );
  }
};
