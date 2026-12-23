import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { getReportEditorClient } from "@/lib/auth";

export const runtime = "nodejs";

export const POST = async (req: NextRequest) => {
  try {
    await getReportEditorClient();
  } catch {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const slug = formData.get("slug") as string | null;
    const file = formData.get("file") as File | null;

    if (!slug || !file || file.size === 0) {
      return NextResponse.json(
        { success: false, message: "Missing slug or file" },
        { status: 400 }
      );
    }

    const safeSlug = slug.replace(/[^a-zA-Z0-9-_]/g, "");
    const uploadDir = path.join(
      process.cwd(),
      "public",
      "upload",
      "reports",
      safeSlug
    );

    await fs.mkdir(uploadDir, { recursive: true });

    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const fileName = `${Date.now()}-${safeName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    await fs.writeFile(path.join(uploadDir, fileName), buffer);

    return NextResponse.json({
      success: true,
      url: `/upload/reports/${safeSlug}/${fileName}`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Upload failed" },
      { status: 500 }
    );
  }
};
