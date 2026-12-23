import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { getReportEditorClient } from "@/lib/auth";

export const runtime = "nodejs";

const DATA_DIR = path.join(process.cwd(), "data", "press-reports");

function safeSlug(slug: string) {
  return slug.replace(/[^a-zA-Z0-9-_]/g, "");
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

  try {
    const filePath = path.join(DATA_DIR, `${safeSlug(slug)}.json`);
    const raw = await fs.readFile(filePath, "utf-8");

    return NextResponse.json({ success: true, data: JSON.parse(raw) });
  } catch {
    return NextResponse.json({ success: true, data: null });
  }
};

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
    const body = await req.json();
    const slug = body?.slug as string | undefined;

    if (!slug) {
      return NextResponse.json(
        { success: false, message: "Missing slug" },
        { status: 400 }
      );
    }

    await fs.mkdir(DATA_DIR, { recursive: true });

    const dataToSave = { ...body, updatedAt: new Date().toISOString() };

    const filePath = path.join(DATA_DIR, `${safeSlug(slug)}.json`);
    await fs.writeFile(filePath, JSON.stringify(dataToSave, null, 2), "utf-8");

    return NextResponse.json({ success: true, data: dataToSave });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to save report" },
      { status: 500 }
    );
  }
};
