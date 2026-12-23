"use client";

import { useCallback, useRef, useState } from "react";
import { FileSpreadsheet, UploadCloud } from "lucide-react";
import { parseSpreadsheetFile } from "@/lib/reportSpreadsheet";

export default function UploadStep({
  onParsed,
  fileName,
}: {
  onParsed: (
    headers: string[],
    rows: Record<string, unknown>[],
    fileName: string,
    file: File
  ) => void;
  fileName?: string | null;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      setLoading(true);

      try {
        const { headers, rows } = await parseSpreadsheetFile(file);

        if (!headers.length || !rows.length) {
          setError("Couldn't find any rows in that file. Please check the file and try again.");
          setLoading(false);
          return;
        }

        onParsed(headers, rows, file.name, file);
      } catch (err) {
        console.error(err);
        setError("Couldn't read that file. Please upload a valid .csv or .xlsx file.");
      } finally {
        setLoading(false);
      }
    },
    [onParsed]
  );

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-12 flex flex-col items-center justify-center text-center transition-colors
          ${isDragging ? "border-[#D34586] bg-[#D34586]/5" : "border-gray-200 hover:border-[#1676BF] hover:bg-gray-50"}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
        />

        <div className="w-14 h-14 rounded-2xl bg-[#1676BF]/10 flex items-center justify-center mb-4">
          <UploadCloud className="w-7 h-7 text-[#1676BF]" />
        </div>

        <p className="font-semibold text-[#0B163F]">
          {loading ? "Reading file..." : "Drop your outlets CSV or Excel file here"}
        </p>
        <p className="text-sm text-gray-500 mt-1">
          or click to browse &middot; .csv, .xlsx, .xls
        </p>

        {fileName && !loading && (
          <div className="mt-4 inline-flex items-center gap-2 text-sm text-[#0B163F] bg-gray-100 rounded-full px-4 py-1.5">
            <FileSpreadsheet className="w-4 h-4" />
            {fileName}
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600 font-medium">{error}</p>
      )}

      <p className="text-xs text-gray-400">
        Any column headers work &mdash; you&apos;ll map them to the right fields on the next step.
        At minimum your file needs an outlet name and its article URL.
      </p>
    </div>
  );
}
