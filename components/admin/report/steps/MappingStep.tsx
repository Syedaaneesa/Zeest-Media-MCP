"use client";

import {
  ColumnMapping,
  REPORT_TARGET_FIELDS,
  ReportTargetField,
} from "@/lib/reportTypes";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertTriangle } from "lucide-react";

export default function MappingStep({
  headers,
  mapping,
  onChange,
  previewRows,
}: {
  headers: string[];
  mapping: ColumnMapping;
  onChange: (next: ColumnMapping) => void;
  previewRows: Record<string, unknown>[];
}) {
  const usedFields = Object.values(mapping);
  const missingOutletName = !usedFields.includes("outletName");
  const missingUrl = !usedFields.includes("url");

  return (
    <div className="space-y-5">
      <p className="text-sm text-gray-500">
        Your file&apos;s column headers can vary from source to source &mdash; tell us what each
        column means. We&apos;ve guessed based on the header names, double-check before continuing.
      </p>

      {(missingOutletName || missingUrl) && (
        <div className="flex items-center gap-2 rounded-xl bg-orange-50 text-orange-700 text-sm font-medium px-4 py-3">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Map at least one column each to Outlet Name and Article URL to continue.
        </div>
      )}

      <div className="rounded-2xl border border-gray-100 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-1/3">Column in your file</TableHead>
              <TableHead className="w-1/3">Maps to</TableHead>
              <TableHead className="w-1/3">Sample value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {headers.map((header) => (
              <TableRow key={header}>
                <TableCell className="font-medium text-[#0B163F]">
                  {header}
                </TableCell>
                <TableCell>
                  <Select
                    value={mapping[header] || "ignore"}
                    onValueChange={(value: ReportTargetField) =>
                      onChange({ ...mapping, [header]: value })
                    }
                  >
                    <SelectTrigger className="w-full bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {REPORT_TARGET_FIELDS.map((field) => (
                        <SelectItem key={field.value} value={field.value}>
                          {field.label}
                          {field.required ? " *" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-sm text-gray-500 truncate max-w-60">
                  {String(previewRows?.[0]?.[header] ?? "")}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
