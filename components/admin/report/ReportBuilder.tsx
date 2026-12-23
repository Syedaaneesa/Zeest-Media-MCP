"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  Link2,
  Loader2,
  RotateCcw,
  Save,
  SaveAll,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import UploadStep from "@/components/admin/report/steps/UploadStep";
import MappingStep from "@/components/admin/report/steps/MappingStep";
import OutletsStep from "@/components/admin/report/steps/OutletsStep";
import SettingsStep from "@/components/admin/report/steps/SettingsStep";
import ReportTemplate from "@/components/admin/report/ReportTemplate";
import ReportStepper, {
  REPORT_STEPS,
  type BuilderStep,
} from "@/components/admin/report/ReportStepper";
import {
  ColumnMapping,
  computeVisibleStats,
  DEFAULT_SCREENSHOT_PAGE_LIMIT,
  emptySettings,
  OutletRow,
  ReportSettings,
  StoredReport,
} from "@/lib/reportTypes";
import { autoDetectColumnMapping } from "@/lib/reportColumnMapping";
import { toNumberOrNull, toStringOrNull } from "@/lib/reportSpreadsheet";
import { resolveOutletLogo } from "@/lib/reportOutletLogos";
import { compressImageFile } from "@/lib/compressImage";
import { toast } from "sonner";
import axios from "axios";

type Step = BuilderStep;

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
}

function stripHtml(html?: string) {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, "").trim();
}

// Baseline values supplied for the publications in the default report set.
// Explicitly entered/imported values always take precedence over these estimates.
const OUTLET_STAT_DEFAULTS: Record<string, Pick<OutletRow, "potentialViews" | "topCountry" | "domainAuthority" | "globalRank">> = {
  "finance.yahoo.com": { potentialViews: 140_000_000, topCountry: "US", domainAuthority: 59, globalRank: "6" },
  "markets.businessinsider.com": { potentialViews: 2_100_000, topCountry: "US", domainAuthority: 94, globalRank: "658" },
  "www.theglobeandmail.com": { potentialViews: 140_000_000, topCountry: "US", domainAuthority: 59, globalRank: "6" },
  "www.advfn.com": { potentialViews: 22_000_000, topCountry: "US", domainAuthority: 82, globalRank: "15,453" },
  "www.barchart.com": { potentialViews: 140_000_000, topCountry: "US", domainAuthority: 59, globalRank: "6" },
  "www.benzinga.com": { potentialViews: 1_600_000, topCountry: "US", domainAuthority: 86, globalRank: "16,697" },
  "www.digitaljournal.com": { potentialViews: 140_000_000, topCountry: "US", domainAuthority: 59, globalRank: "6" },
  "www.streetinsider.com": { potentialViews: 66_700, topCountry: "US", domainAuthority: 83, globalRank: "116,239" },
  "ceo.ca": { potentialViews: 140_000_000, topCountry: "US", domainAuthority: 59, globalRank: "6" },
};

function applyOutletStatDefaults(row: OutletRow): OutletRow {
  let hostname = "";
  try {
    hostname = new URL(row.url).hostname.toLowerCase();
  } catch {
    return row;
  }
  const defaults = OUTLET_STAT_DEFAULTS[hostname];
  if (!defaults) return row;
  return {
    ...row,
    potentialViews: row.potentialViews ?? defaults.potentialViews,
    topCountry: row.topCountry || defaults.topCountry,
    domainAuthority: row.domainAuthority ?? defaults.domainAuthority,
    globalRank: row.globalRank || defaults.globalRank,
  };
}

export default function ReportBuilder({
  post,
  slug,
}: {
  post: any;
  slug: string;
}) {
  const router = useRouter();

  const [loadingExisting, setLoadingExisting] = useState(true);
  const [step, setStep] = useState<Step>("upload");
  const [fileName, setFileName] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, unknown>[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [rows, setRows] = useState<OutletRow[]>([]);
  const [settings, setSettings] = useState<ReportSettings>(emptySettings());
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [sourceFileUrl, setSourceFileUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [sendingReport, setSendingReport] = useState(false);
  const [clientReportUrl, setClientReportUrl] = useState<string | null>(null);

  const publicReportUrl = clientReportUrl;

  const defaultSettingsFromPost = useMemo<ReportSettings>(() => {
    let publishedDate = "";
    try {
      if (post?.date) publishedDate = format(new Date(post.date), "MMM d, yyyy");
    } catch {
      publishedDate = "";
    }

    return {
      issuerName: post?._embedded?.author?.[0]?.name || "",
      mediaContactName: "",
      website: "",
      headline: stripHtml(post?.title?.rendered),
      publishedDate,
      heroImageUrl:
        post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
        post?.acf_logo_url ||
        "",
      totalReach: null,
      totalPlacements: null,
      screenshotPageLimit: DEFAULT_SCREENSHOT_PAGE_LIMIT,
    };
  }, [post]);

  // Load any previously saved report for this press release.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(
          `/api/admin/press-report?slug=${encodeURIComponent(slug)}`
        );
        const json = await res.json();        
        const existing: StoredReport | null = json?.data ?? null;

        if (cancelled) return;

        if (existing && existing.rows?.length) {
          setRows(existing.rows.map(applyOutletStatDefaults));
          setSettings({ ...defaultSettingsFromPost, ...existing.settings });
          setMapping(existing.columnMapping || {});
          setSourceFileUrl(existing.sourceFileUrl || null);
          setFileName(existing.sourceFileName || null);
          setStep("preview");
        } else {
          setSettings(defaultSettingsFromPost);
        }
      } catch (err) {
        console.error(err);
        setSettings(defaultSettingsFromPost);
      } finally {
        if (!cancelled) setLoadingExisting(false);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Shared with the server-rendered print page (app/report-print/[slug]) so
  // both always agree on which stat columns are shown.
  const visibleStats = useMemo(() => computeVisibleStats(rows), [rows]);

  const autoReach = useMemo(() => {
    if (!visibleStats.potentialViews) return null;
    return rows.reduce((sum, r) => sum + (r.potentialViews || 0), 0);
  }, [rows, visibleStats.potentialViews]);

  const uploadFile = async (file: File): Promise<string> => {
    const optimized = await compressImageFile(file);

    const formData = new FormData();
    formData.append("slug", slug);
    formData.append("file", optimized);

    const res = await fetch("/api/admin/press-report/upload", {
      method: "POST",
      body: formData,
    });

    const json = await res.json();

    if (!json?.success) {
      throw new Error(json?.message || "Upload failed");
    }

    return json.url as string;
  };

  const handleParsed = (
    parsedHeaders: string[],
    parsedRows: Record<string, unknown>[],
    parsedFileName: string,
    parsedFile: File
  ) => {
    setHeaders(parsedHeaders);
    setRawRows(parsedRows);
    setFileName(parsedFileName);
    setMapping(autoDetectColumnMapping(parsedHeaders));
    setStep("mapping");

    // Kept around (uploaded in the background) so it can be offered as a
    // direct "Export as Excel" download on the public press-release page -
    // the exact file the admin uploaded, not a regenerated one.
    setSourceFileUrl(null);
    uploadFile(parsedFile)
      .then((url) => setSourceFileUrl(url))
      .catch((err) => console.error("Source file upload failed:", err));
  };

  const buildRowsFromMapping = () => {
    const findHeaderFor = (field: string) =>
      Object.keys(mapping).find((h) => mapping[h] === field);

    const outletHeader = findHeaderFor("outletName");
    const urlHeader = findHeaderFor("url");
    const dateHeader = findHeaderFor("publishedDate");
    const viewsHeader = findHeaderFor("potentialViews");
    const daHeader = findHeaderFor("domainAuthority");
    const rankHeader = findHeaderFor("globalRank");
    const countryHeader = findHeaderFor("topCountry");

    const nextRows: OutletRow[] = rawRows
      .map((raw): OutletRow | null => {
        const outletName = outletHeader
          ? String(raw[outletHeader] ?? "").trim()
          : "";
        const url = urlHeader ? String(raw[urlHeader] ?? "").trim() : "";

        if (!outletName && !url) return null;

        const { logoUrl } = resolveOutletLogo(outletName, url);

        return applyOutletStatDefaults({
          id: makeId(),
          outletName: outletName || "Untitled Outlet",
          url,
          publishedDate: dateHeader ? toStringOrNull(raw[dateHeader]) : null,
          potentialViews: viewsHeader ? toNumberOrNull(raw[viewsHeader]) : null,
          domainAuthority: daHeader ? toNumberOrNull(raw[daHeader]) : null,
          globalRank: rankHeader ? toStringOrNull(raw[rankHeader]) : null,
          topCountry: countryHeader ? toStringOrNull(raw[countryHeader]) : null,
          logoUrl,
          logoIsCustom: false,
          screenshotUrl: null,
        });
      })
      .filter((r): r is OutletRow => r !== null);

    setRows(nextRows);
    setStep("outlets");
  };

  const persistReport = async (): Promise<boolean> => {
    setSaving(true);
    setSaved(false);

    try {
      const body: StoredReport = {
        slug,
        wpPostId: post?.id ?? null,
        settings,
        rows,
        columnMapping: mapping,
        sourceFileUrl,
        sourceFileName: fileName,
      };

      const res = await fetch("/api/admin/press-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const json = await res.json();

      if (json?.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
        return true;
      }
      toast.error(json?.message || "Could not save report draft.");
      return false;
    } catch (err) {
      console.error(err);
      toast.error("Could not save report draft.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const sendReportToClient = async () => {
    const wpPrUrl = typeof post?.slug === "string" ? 'http://zeestmedia.com/newsroom/'+post.slug.trim() : "";
    if (!wpPrUrl) {
      toast.error("The WordPress newsroom URL is missing for this article.");
      return;
    }    

    setSendingReport(true);
    try {
      const reportSaved = await persistReport();
      if (!reportSaved) return;

      const response = await fetch("/api/admin/press-report/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wpPrUrl, slug }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Could not send report to client.");
      }

      if (result.reportUrl) setClientReportUrl(result.reportUrl);
      if (result.emailSent) {
        toast.success("Report attached to the press release and emailed to the publisher.");
      } else {
        toast.error(result.message || "Report was attached, but email delivery failed.");
      }
    } catch (err) {
      console.error("Send report failed:", err);
      toast.error(err instanceof Error ? err.message : "Could not send report to client.");
    } finally {
      setSendingReport(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadError(null);

    try {
      await persistReport();

      const res = await fetch(
        `/api/admin/press-report/pdf?slug=${encodeURIComponent(slug)}`
      );

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.message || "Failed to generate PDF");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${slug}-press-release-report.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF generation failed:", err);
      setDownloadError(
        err instanceof Error
          ? err.message
          : "Couldn't generate the PDF. Please try again."
      );
    } finally {
      setDownloading(false);
    }
  };

  const startOver = () => {
    setHeaders([]);
    setRawRows([]);
    setMapping({});
    setRows([]);
    setFileName(null);
    setSourceFileUrl(null);
    setStep("upload");
  };

  const handleCopyPublicLink = async () => {
    if (!publicReportUrl) {
      toast.info("Send the report to the client first to generate its secure link.");
      return;
    }
    try {
      await navigator.clipboard.writeText(publicReportUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const stepIndex = REPORT_STEPS.findIndex((s) => s.id === step);

  if (loadingExisting) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#1676BF] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => router.push(`/newsroom/${slug}/`)}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#0B163F] shrink-0"
            >
              <ArrowLeft className="w-4 h-4" /> Back to press release
            </button>
            <span className="hidden sm:block text-gray-300">|</span>
            <h1 className="text-sm font-bold text-[#0B163F] truncate hidden sm:block">
              {stripHtml(post?.title?.rendered)}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {rows.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={persistReport}
                disabled={saving}
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : saved ? (
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {saved ? "Saved" : "Save Draft"}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={startOver}
            >
              <RotateCcw className="w-4 h-4" /> Start Over
            </Button>
          </div>
        </div>

        {/* Stepper */}
        <ReportStepper
          step={step}
          canJumpTo={(i) => i < stepIndex || (i === 1 && headers.length > 0)}
          onStepClick={setStep}
        />
      </div>

      <div
        className={`max-w-7xl mx-auto px-6 py-8 ${
          step === "mapping" || step === "outlets" || step === "settings"
            ? "pb-28"
            : ""
        }`}
      >
        <div className="bg-white rounded-3xl border border-gray-100 p-6 lg:p-8 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              {step === "upload" && (
                <UploadStep onParsed={handleParsed} fileName={fileName} />
              )}

              {step === "mapping" && (
                <MappingStep
                  headers={headers}
                  mapping={mapping}
                  onChange={setMapping}
                  previewRows={rawRows}
                />
              )}

              {step === "outlets" && (
                <OutletsStep
                  rows={rows}
                  onChange={setRows}
                  onUploadFile={uploadFile}
                  visibleStats={visibleStats}
                  screenshotPageLimit={settings.screenshotPageLimit}
                  onScreenshotPageLimitChange={(limit) =>
                    setSettings((prev) => ({ ...prev, screenshotPageLimit: limit }))
                  }
                />
              )}

              {step === "settings" && (
                <SettingsStep
                  settings={settings}
                  onChange={(patch) =>
                    setSettings((prev) => ({ ...prev, ...patch }))
                  }
                  onUploadHero={uploadFile}
                  autoReach={autoReach}
                  autoPlacements={rows.length}
                />
              )}

              {step === "preview" && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <FileSpreadsheet className="w-4 h-4" />
                      {rows.length} outlet{rows.length === 1 ? "" : "s"} in this
                      report
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" onClick={() => setStep("settings")}>
                        <ArrowLeft className="w-4 h-4" /> Edit Details
                      </Button>
                      <Button
                        onClick={handleDownload}
                        disabled={downloading}
                        className="bg-[#D34586] hover:bg-[#D34586]/90 min-w-47.5 justify-center"
                      >
                        {downloading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                        {downloading ? "Generating PDF…" : "Download PDF Report"}
                      </Button>
                      <Button
                        type="button"
                        onClick={sendReportToClient}
                        disabled={sendingReport || saving || rows.length === 0}
                        className="bg-[#0B163F] hover:bg-[#0B163F]/90 text-white"
                      >
                        {sendingReport ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        {sendingReport ? "Sending…" : "Send Report to Client"}
                      </Button>
                    </div>
                  </div>

                  {/* Public shareable report link (PDF preview + PDF/Excel
                      downloads) - separate from the press-release article. */}
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5">
                    <Link2 className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-400 shrink-0">
                      Report Link
                    </span>
                    <span className="text-sm text-[#1676BF] truncate flex-1 min-w-30">
                      {publicReportUrl || "Send the report to the client to generate a secure link."}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleCopyPublicLink}
                      disabled={!publicReportUrl}
                    >
                      {copiedLink ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      {copiedLink ? "Copied" : "Copy"}
                    </Button>
                  </div>

                  {downloadError && (
                    <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {downloadError}
                    </div>
                  )}

                  {downloading && (
                    <p className="text-xs text-gray-400">
                      Generating your PDF on the server - this is usually
                      quick, but reports with many screenshots can take a
                      little longer. Please don&apos;t close this tab.
                    </p>
                  )}

                  <div>
                    <ReportTemplate
                      settings={settings}
                      rows={rows}
                      visibleStats={visibleStats}
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Fixed Back/Continue bar so these steps don't require scrolling to
          the bottom of a long page just to move on. */}
      {(step === "mapping" || step === "outlets" || step === "settings") && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-100 shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
          <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between">
            <Button
              variant="outline"
              onClick={() => {
                if (step === "mapping") setStep("upload");
                else if (step === "outlets") {
                  setStep(headers.length ? "mapping" : "upload");
                } else if (step === "settings") setStep("outlets");
              }}
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>

            {step === "mapping" && (
              <Button
                onClick={buildRowsFromMapping}
                disabled={
                  !Object.values(mapping).includes("outletName") ||
                  !Object.values(mapping).includes("url")
                }
                className="bg-[#D34586] hover:bg-[#D34586]/90"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </Button>
            )}

            {step === "outlets" && (
              <Button
                onClick={() => setStep("settings")}
                disabled={!rows.length}
                className="bg-[#D34586] hover:bg-[#D34586]/90"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </Button>
            )}

            {step === "settings" && (
              <Button
                onClick={() => setStep("preview")}
                className="bg-[#D34586] hover:bg-[#D34586]/90"
              >
                Preview Report <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
