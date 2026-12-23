import * as XLSX from "xlsx";

export type ParsedSpreadsheet = {
  headers: string[];
  rows: Record<string, unknown>[];
};

// Reads a .csv / .xlsx / .xls file entirely in the browser (no upload needed
// just to read the outlet list) and returns its headers + row objects.
export async function parseSpreadsheetFile(
  file: File
): Promise<ParsedSpreadsheet> {
  const buffer = await file.arrayBuffer();

  const workbook = XLSX.read(buffer, { type: "array" });

  const firstSheetName = workbook.SheetNames[0];

  if (!firstSheetName) {
    return { headers: [], rows: [] };
  }

  const sheet = workbook.Sheets[firstSheetName];

  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: true,
  });

  const headerRows = XLSX.utils.sheet_to_json<string[]>(sheet, {
    header: 1,
    range: 0,
  });

  const headers = (headerRows?.[0] || []).map((h) => String(h).trim()).filter(Boolean);

  return { headers, rows };
}

export function toNumberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;

  const cleaned = String(value).replace(/[,%\s]/g, "");
  const num = Number(cleaned);

  return Number.isFinite(num) ? num : null;
}

export function toStringOrNull(value: unknown): string | null {
  if (value === null || value === undefined) return null;

  const str = String(value).trim();

  return str.length ? str : null;
}
