// Shared, server-only helper for reading a saved press-release report off
// disk. Used by the public report endpoints (app/api/press-report/*) and by
// the public press-release page itself, so they all agree on where a saved
// report lives without duplicating the admin API's file-reading logic.
import fs from "fs/promises";
import path from "path";
import type { StoredReport } from "./reportTypes";

const DATA_DIR = path.join(process.cwd(), "data", "press-reports");

export function safeReportSlug(slug: string) {
  return slug.replace(/[^a-zA-Z0-9-_]/g, "");
}

export async function readStoredReport(
  slug: string
): Promise<StoredReport | null> {
  try {
    const raw = await fs.readFile(
      path.join(DATA_DIR, `${safeReportSlug(slug)}.json`),
      "utf-8"
    );
    return JSON.parse(raw) as StoredReport;
  } catch {
    return null;
  }
}
