// Public, read-only existence check for a press release's saved report -
// tells the public press-release page whether to show the "Export as PDF /
// Excel" options, without exposing the full report data (rows, settings,
// column mapping) the way the admin endpoint does.
import { NextRequest, NextResponse } from "next/server";
import { readStoredReport } from "@/lib/reportStorage";

export const GET = async (req: NextRequest) => {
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
    return NextResponse.json({ success: true, exists: false });
  }

  return NextResponse.json({
    success: true,
    exists: true,
    sourceFileUrl: stored.sourceFileUrl || null,
    sourceFileName: stored.sourceFileName || null,
  });
};
