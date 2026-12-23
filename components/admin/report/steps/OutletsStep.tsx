"use client";

import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowDownAZ,
  ArrowUp,
  ArrowUpAZ,
  ImagePlus,
  Link2,
  Loader2,
  Trash2,
} from "lucide-react";
import { OutletRow } from "@/lib/reportTypes";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { VisibleStats } from "@/components/admin/report/ReportTemplate";

type SortKey = "outletName" | "potentialViews" | "domainAuthority";

function Monogram({ name, size = 48 }: { name: string; size?: number }) {
  const letter = name?.trim()?.[0]?.toUpperCase() || "?";
  return (
    <div
      className="rounded-lg bg-[#0B163F]/5 text-[#0B163F] font-bold flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      {letter}
    </div>
  );
}

export default function OutletsStep({
  rows,
  onChange,
  onUploadFile,
  visibleStats,
  screenshotPageLimit,
  onScreenshotPageLimitChange,
}: {
  rows: OutletRow[];
  onChange: (rows: OutletRow[]) => void;
  onUploadFile: (file: File) => Promise<string>;
  visibleStats: VisibleStats;
  screenshotPageLimit: number;
  onScreenshotPageLimitChange: (limit: number) => void;
}) {
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" } | null>(null);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});
  const logoInputs = useRef<Record<string, HTMLInputElement | null>>({});
  
  const updateRow = (id: string, patch: Partial<OutletRow>) => {
    onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRow = (id: string) => {
    onChange(rows.filter((r) => r.id !== id));
  };

  // Moves a link-only outlet into the Screenshot Pages group by inserting it
  // right at the end of that group (position screenshotPageLimit), rather
  // than jumping it to the very top - every other outlet keeps its existing
  // order, this one just joins the screenshot section.
  const moveToScreenshotPages = (id: string) => {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    const rest = rows.filter((r) => r.id !== id);
    const insertAt = Math.max(0, Math.min(screenshotPageLimit - 1, rest.length));
    onChange([...rest.slice(0, insertAt), row, ...rest.slice(insertAt)]);
  };

  // Mirror of moveToScreenshotPages: sends a screenshot-page outlet down into
  // Link Only by inserting it right at the start of that group (position
  // screenshotPageLimit) - the next outlet in line slides up to fill its
  // screenshot slot, everything else keeps its order.
  const moveToLinkOnly = (id: string) => {
    const row = rows.find((r) => r.id === id);
    if (!row) return;
    const rest = rows.filter((r) => r.id !== id);
    const insertAt = Math.max(0, Math.min(screenshotPageLimit, rest.length));
    onChange([...rest.slice(0, insertAt), row, ...rest.slice(insertAt)]);
  };

  const applySort = (key: SortKey) => {
    const dir = sort?.key === key && sort.dir === "asc" ? "desc" : "asc";
    setSort({ key, dir });

    const sorted = [...rows].sort((a, b) => {
      const av = a[key];
      const bv = b[key];

      if (typeof av === "number" || typeof bv === "number") {
        const an = Number(av ?? 0);
        const bn = Number(bv ?? 0);
        return dir === "asc" ? an - bn : bn - an;
      }

      const as = String(av ?? "").toLowerCase();
      const bs = String(bv ?? "").toLowerCase();
      return dir === "asc" ? as.localeCompare(bs) : bs.localeCompare(as);
    });

    onChange(sorted);
  };

  const handleUpload = async (
    rowId: string,
    file: File,
    field: "screenshotUrl" | "logoUrl"
  ) => {
    setBusyRowId(rowId);
    try {
      const url = await onUploadFile(file);
      updateRow(rowId, {
        [field]: url,
        ...(field === "logoUrl" ? { logoIsCustom: true } : {}),
      } as Partial<OutletRow>);
    } catch (err) {
      console.error(err);
    } finally {
      setBusyRowId(null);
    }
  };

  const detailedRows = rows.slice(0, screenshotPageLimit);
  const linkOnlyRows = rows.slice(screenshotPageLimit);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {rows.length} outlet{rows.length === 1 ? "" : "s"} &middot; upload a screenshot for
          each placement, fix any details, and reorder if needed.
        </p>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applySort("outletName")}
          >
            {sort?.key === "outletName" && sort.dir === "desc" ? (
              <ArrowUpAZ className="w-4 h-4" />
            ) : (
              <ArrowDownAZ className="w-4 h-4" />
            )}
            Sort by name
          </Button>
          {visibleStats.potentialViews && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => applySort("potentialViews")}
            >
              Sort by views
            </Button>
          )}
        </div>
      </div>

      {/* Full screenshot-page outlets */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#1676BF]">
            Screenshot Pages
          </span>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#1676BF]/10 text-[#1676BF]">
            {detailedRows.length}
          </span>

          <div className="flex items-center gap-1.5 sm:ml-auto text-xs text-gray-500">
            <label htmlFor="screenshot-page-limit" className="whitespace-nowrap">
              Full-page count
            </label>
            <Input
              id="screenshot-page-limit"
              type="number"
              min={0}
              max={rows.length}
              value={screenshotPageLimit}
              onChange={(e) =>
                onScreenshotPageLimitChange(
                  Math.max(
                    0,
                    Math.min(rows.length, Number(e.target.value) || 0)
                  )
                )
              }
              className="w-16 h-7 px-2 text-xs"
            />
            <span className="whitespace-nowrap">of {rows.length}</span>
          </div>
        </div>
        <p className="text-xs text-gray-400">
          These outlets (the first {screenshotPageLimit} in the list) get a full page
          with logo and screenshot &mdash; the rest are listed as links only. Use the
          count above to change how many, or the move buttons on each outlet to send
          it between the two groups.
        </p>

        {detailedRows.length === 0 && (
          <p className="text-sm text-gray-400 italic">
            No outlets set to get a full screenshot page.
          </p>
        )}

        <div className="space-y-3">
          {detailedRows.map((row) => (
            <div
              key={row.id}
              className="relative rounded-2xl border border-gray-100 p-4 grid grid-cols-1 md:grid-cols-[auto_1fr_auto] gap-4 items-start bg-white"
            >
              {/* Logo */}
              <div className="flex flex-col items-center gap-1.5">
                {row.logoUrl ? (
                  <img
                    src={row.logoUrl}
                    alt={row.outletName}
                    className="w-12 h-12 object-contain rounded-lg border border-gray-100 bg-white"
                  />
                ) : (
                  <Monogram name={row.outletName} size={48} />
                )}
                <input
                  ref={(el) => {
                    logoInputs.current[row.id] = el;
                  }}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(row.id, file, "logoUrl");
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => logoInputs.current[row.id]?.click()}
                  className="text-[10px] text-[#1676BF] hover:underline"
                >
                  Change logo
                </button>
              </div>

              {/* Details */}
              <div className="min-w-0 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-gray-400 uppercase">
                      Outlet Name
                    </label>
                    <Input
                      value={row.outletName}
                      onChange={(e) =>
                        updateRow(row.id, { outletName: e.target.value })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-gray-400 uppercase">
                      Article URL
                    </label>
                    <Input
                      value={row.url}
                      onChange={(e) => updateRow(row.id, { url: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-gray-400 uppercase">
                      Published
                    </label>
                    <Input
                      value={row.publishedDate ?? ""}
                      placeholder="Uses report date"
                      onChange={(e) =>
                        updateRow(row.id, { publishedDate: e.target.value })
                      }
                      className="mt-1"
                    />
                  </div>
                  {visibleStats.potentialViews && (
                    <div>
                      <label className="text-[11px] font-semibold text-gray-400 uppercase">
                        Potential Views
                      </label>
                      <Input
                        type="number"
                        value={row.potentialViews ?? ""}
                        onChange={(e) =>
                          updateRow(row.id, {
                            potentialViews: e.target.value
                              ? Number(e.target.value)
                              : null,
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                  )}
                  {visibleStats.domainAuthority && (
                    <div>
                      <label className="text-[11px] font-semibold text-gray-400 uppercase">
                        Domain Authority
                      </label>
                      <Input
                        type="number"
                        value={row.domainAuthority ?? ""}
                        onChange={(e) =>
                          updateRow(row.id, {
                            domainAuthority: e.target.value
                              ? Number(e.target.value)
                              : null,
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                  )}
                  {visibleStats.globalRank && (
                    <div>
                      <label className="text-[11px] font-semibold text-gray-400 uppercase">
                        Global Rank
                      </label>
                      <Input
                        value={row.globalRank ?? ""}
                        onChange={(e) =>
                          updateRow(row.id, { globalRank: e.target.value })
                        }
                        className="mt-1"
                      />
                    </div>
                  )}
                  {visibleStats.topCountry && (
                    <div>
                      <label className="text-[11px] font-semibold text-gray-400 uppercase">
                        Top Country
                      </label>
                      <Input
                        value={row.topCountry ?? ""}
                        onChange={(e) =>
                          updateRow(row.id, { topCountry: e.target.value })
                        }
                        className="mt-1"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Screenshot + remove */}
              <div className="flex flex-wrap md:flex-col items-center gap-2 md:w-36">
                <input
                  ref={(el) => {
                    fileInputs.current[row.id] = el;
                  }}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(row.id, file, "screenshotUrl");
                    e.target.value = "";
                  }}
                />

                <button
                  type="button"
                  onClick={() => fileInputs.current[row.id]?.click()}
                  className="w-28 h-20 rounded-lg border border-dashed border-gray-200 hover:border-[#1676BF] bg-gray-50 flex items-center justify-center overflow-hidden shrink-0"
                >
                  {busyRowId === row.id ? (
                    <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                  ) : row.screenshotUrl ? (
                    <img
                      src={"/api/images?url="+row.screenshotUrl}
                      alt="Screenshot"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="w-5 h-5 text-gray-300" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => moveToLinkOnly(row.id)}
                  className="text-[11px] text-gray-400 hover:text-[#1676BF] hover:underline flex items-center gap-1"
                  title="Move to Link Only"
                >
                  <ArrowDown className="w-3 h-3" /> Move Down
                </button>

                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  className="text-[11px] text-red-500 hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Link-only outlets */}
      {linkOnlyRows.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
              Link Only
            </span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
              {linkOnlyRows.length}
            </span>
          </div>
          <p className="text-xs text-gray-400">
            No screenshot or logo needed for these &mdash; they show up in the report as
            a plain outlet + link row. Use the move-up button to send one into
            Screenshot Pages above.
          </p>

          <div className="rounded-2xl border border-gray-100 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="w-1/3">Outlet Name</TableHead>
                  <TableHead>Article URL</TableHead>
                  <TableHead className="w-36" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {linkOnlyRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Link2 className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                        <Input
                          value={row.outletName}
                          onChange={(e) =>
                            updateRow(row.id, { outletName: e.target.value })
                          }
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Input
                        value={row.url}
                        onChange={(e) => updateRow(row.id, { url: e.target.value })}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => moveToScreenshotPages(row.id)}
                          className="text-[11px] text-gray-400 hover:text-[#1676BF] hover:underline flex items-center gap-1 cursor-pointer"
                          title="Move to Screenshot Pages"
                          aria-label={`Move ${row.outletName} to Screenshot Pages`}
                        >
                          <ArrowUp className="w-3 h-3" /> Move Up
                        </button>
                        <button
                          type="button"
                          onClick={() => removeRow(row.id)}
                          className="text-[11px] text-red-500 hover:underline flex items-center gap-1 cursor-pointer"
                          aria-label={`Remove ${row.outletName}`}
                        >
                          <Trash2 className="w-3 h-3" /> Remove
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
