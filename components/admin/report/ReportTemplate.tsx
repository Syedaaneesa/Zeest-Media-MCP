"use client";

import { useState } from "react";
import { Globe2, Link2, ImageOff, ExternalLink } from "lucide-react";
import {
  fillOutletStatDefaults,
  formatCompactViews,
  OutletRow,
  ReportSettings,
  VisibleStats,
} from "@/lib/reportTypes";

// Re-exported so existing imports (e.g. OutletsStep.tsx) keep working
// unchanged - the canonical definition now lives in lib/reportTypes.ts so
// the server-side PDF builder (lib/reportPdfDocument.tsx) can share it
// without importing this "use client" file.
export type { VisibleStats };

export const REPORT_PAGE_WIDTH = 1120;
export const REPORT_PAGE_HEIGHT = 792;

// How many outlet links fit comfortably on one "more placements" page.
const LINKS_PER_PAGE = 11;

function formatNumber(value?: number | null) {
  if (value === null || value === undefined) return null;
  return value.toLocaleString();
}

function ReportPage({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      data-report-page
      className={`relative shrink-0 overflow-hidden bg-white p-10 flex flex-col ${className}`}
      style={{ width: REPORT_PAGE_WIDTH, height: REPORT_PAGE_HEIGHT }}
    >
      {children}
    </div>
  );
}

function StatBadge({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  if (value === null) return null;

  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-3 text-center">
      <p className="text-2xl font-bold text-primary leading-tight truncate">
        {value}
      </p>
      <p className="text-[14px] font-medium uppercase tracking-wide text-gray-600 mt-1">
        {label}
      </p>
    </div>
  );
}


function OutletIdentity({ row }: { row: OutletRow }) {
  const [logoBroken, setLogoBroken] = useState(false);
  const showLogo = Boolean(row.logoUrl) && !logoBroken;

  if (showLogo) {
    return (
        <img
          src={row.logoUrl as string}
          alt={row.outletName}
          className="h-20 w-aut max-w-50 object-contain self-start"
          onError={() => setLogoBroken(true)}
        />
    );
  }

  return (
    <a
      href={row.url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2 min-w-0 text-[#0B163F] hover:text-[#1676BF] transition-colors"
    >
      <h2 className="text-xl font-bold truncate">{row.outletName}</h2>
      <ExternalLink className="w-4 h-4 shrink-0 text-gray-300" />
    </a>
  );
}


function OutletScreenshot({ row }: { row: OutletRow }) {
  const [broken, setBroken] = useState(false);
  const showImage = Boolean(row.screenshotUrl) && !broken;

  if (showImage) {
    return (
      <img
        src={"/api/images?url="+row.screenshotUrl as string}
        alt={`${row.outletName} screenshot`}
        className="w-full h-full max-h-[80vh] object-contain"
        onError={() => setBroken(true)}
      />
    );
  }

  return (
    <a
      href={row.url}
      target="_blank"
      rel="noreferrer"
      className="flex flex-col items-center gap-2 text-[#1676BF] hover:text-[#0B163F] transition-colors p-6 text-center"
    >
      <ExternalLink className="w-8 h-8" />
      <p className="text-sm font-semibold">View Article</p>
      <p className="text-xs text-gray-400 break-all">{row.url}</p>
    </a>
  );
}

function CoverPage({
  settings,
  rows,
}: {
  settings: ReportSettings;
  rows: OutletRow[];
  topLogos: { name: string; logoUrl: string | null }[];
}) {
  const placements = settings.totalPlacements ?? rows.length;

const formatReach = (value: number) => {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  }

  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }

  return value.toString();
};


  const reach = formatReach(Number(settings.totalReach));

  return (
    <ReportPage>
      {/* Body */}
      <div className="flex-1 grid grid-cols-2 gap-8 min-h-0">
        {/* Left */}
        <div className="rounded-3xl border border-gray-100 bg-gray-50 p-8 flex flex-col items-start shadow-sm">
           <img
          src="/logo/logo.png"
          alt="Zeest Media"
          className="h-24 w-auto object-contain"
        />
          <div>
            <h1 className="text-4xl font-bold text-[#0B163F] leading-tight">
              PRESS RELEASE
            </h1>
            <h2 className="text-2xl font-bold text-[#D34586] mt-1">
              DISTRIBUTION REPORT
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Published: {settings.publishedDate || "-"}
            </p>
          </div>

          <div className="mt-auto space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
                Issuer
              </p>
              <p className="text-lg font-semibold text-[#0B163F]">
                {settings.issuerName || "-"}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
                Media Contact
              </p>
              <p className="text-lg font-semibold text-[#0B163F]">
                {settings.mediaContactName || "-"}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
                Website
              </p>
              <a href={settings.website || 'https://zeestmedia.com/newsroom'} className="text-lg font-semibold text-[#1676BF] truncate">
                {settings.website || "-"}
              </a>
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="flex flex-col gap-4 min-h-0">
          <div className="relative flex-3 min-h-0 rounded-2xl overflow-hidden bg-gray-100">
            {settings.heroImageUrl ? (
              <img
                src={"/api/images?url="+settings.heroImageUrl}
                alt={settings.headline}
                className="w-full h-full object-cover shadow-sm"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300">
                <ImageOff className="w-10 h-10" />
              </div>
            )}

            {settings.headline && (
              <div className="absolute inset-x-0 bottom-0 shadow-sm bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5">
                <p className="text-white font-bold text-lg leading-snug line-clamp-3">
                  {settings.headline}
                </p>
              </div>
            )}
          </div>

          <div className="flex-1 grid grid-cols-2 gap-4 ">
            <div className="flex flex-col item center justify-center shadow-sm rounded-2xl border border-gray-100 px-4 py-4 text-center">
              <p className="text-3xl font-bold text-[#D34586]">
                {reach !== null && reach !== undefined
                  ? `${reach}+`
                  : "-"}
              </p>
              <p className="text-sm text-gray-500 mt-1">Potential reach</p>
            </div>
            <div className="flex flex-col item center justify-center  shadow-sm  rounded-2xl border border-gray-100 px-4 py-4 text-center">
              <p className="text-3xl font-bold text-[#1676BF]">
                {formatReach(Number(placements))}+
              </p>
              <p className="text-sm text-gray-500 mt-1">Total Placements</p>
            </div>
          </div>
        </div>
      </div>
    </ReportPage>
  );
}

function OutletPage({
  row,
  fallbackDate,
  visibleStats,
}: {
  row: OutletRow;
  fallbackDate: string;
  visibleStats: VisibleStats;
}) {
  const publishedOn = row.publishedDate || fallbackDate || "-";

  // Stored rows keep genuinely-missing stats as null (so the Outlets step
  // and Excel export show them blank) - this fills in a sensible estimate
  // (a known wire outlet's real numbers, or a generic fallback) purely for
  // display here, without touching the underlying row data.
  const statRow = fillOutletStatDefaults(row);

  const anyStatVisible =
    visibleStats.potentialViews ||
    visibleStats.domainAuthority ||
    visibleStats.globalRank ||
    visibleStats.topCountry;

  return (
    <ReportPage>
      {/* Body */}
      <div className="flex flex-col gap-2">

        <div className="flex-1 grid grid-cols-5 gap-8 min-h-0">
          <div className="col-span-3 rounded-2xl border border-gray-100 bg-gray-50 overflow-hidden flex items-start justify-start">
            <OutletScreenshot row={row} />
          </div>

          <div className="col-span-2 flex flex-col justify-start min-h-0 gap-5">
            <OutletIdentity row={row} />
            <span className="w-fit shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#0B163F]/5 text-[#0B163F]">
              Published On {publishedOn}
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5" /> Article URL
              </p>
              <a href={row.url} className="text-sm text-[#1676BF] break-all leading-relaxed">
                {row.url}
              </a>
            </div>

            {anyStatVisible && (
              <div className="grid grid-cols-2 gap-3 mt-6">
                {visibleStats.potentialViews && (
                  <StatBadge
                    label="Potential Views"
                    value={formatCompactViews(statRow.potentialViews)}
                  />
                )}
                {visibleStats.topCountry && (
                  <StatBadge label="Top Country" value={statRow.topCountry ?? null} />
                )}
                {visibleStats.domainAuthority && (
                  <StatBadge
                    label="Domain Authority"
                    value={formatNumber(statRow.domainAuthority)}
                  />
                )}
                {visibleStats.globalRank && (
                  <StatBadge label="Global Rank" value={statRow.globalRank ?? null} />
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 mt-6 pt-4 border-t border-gray-100">
          <hr className="w-full h-[1.5px] border-0 bg-gray-500" />
          <img src={'/logo/logo.png'} className="w-auto h-10" />
        </div>
      </div>

    </ReportPage>
  );
}

// One row on an "Additional Placements" page. Only shows a logo when it's
// present and actually loads; otherwise the row is just the outlet name and
// URL, still wrapped as a link to the article (no broken-image icon, no
// placeholder box).
function LinkRow({ row }: { row: OutletRow }) {
  // const [logoBroken, setLogoBroken] = useState(false);
  // const showLogo = Boolean(row.logoUrl) && !logoBroken;

  return (
    <a
      href={row.url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-4 rounded-xl border border-gray-100 bg-gray-50 px-5 py-3"
    >
      <div className="min-w-0 flex-1 text-wrap overflow-hidden">
        <p className="text-sm text-[#1676BF] truncate">{row.url}</p>
      </div>

      <ExternalLink className="w-4 h-4 text-gray-300 shrink-0" />
    </a>
  );
}

function LinkListPage({
  rows,
  rangeLabel,
}: {
  rows: OutletRow[];
  rangeLabel: string;
}) {
  return (
    <ReportPage>
      <div className="flex-1 flex flex-col justify-start gap-3">
        {rows.map((row) => (
          <LinkRow key={row.id} row={row} />
        ))}
      </div>
      <div className="flex items-center gap-4 mt-6 pt-4 border-t border-gray-100">
         <span className="text-xs font-semibold w-[15%] text-center px-3 py-1.5 rounded-full bg-[#0B163F]/5 text-[#0B163F]">
          {rangeLabel}
        </span>
          <hr className="w-full h-[1.5px] border-0 bg-gray-500" />
          <img src={'/logo/logo.png'} className="w-auto h-10" />
        </div>
    </ReportPage>
  );
}

// Fixed scatter positions for the faded outlet logos behind the closing
// page's cards - a designed collage rather than truly random placement, so
// it renders the same way every time.
const CLOSING_LOGO_POSITIONS: React.CSSProperties[] = [
  { top: "4%", right: "30%" },
  { top: "3%", right: "16%" },
  { top: "6%", right: "3%" },
  { top: "18%", right: "-1%" },
  { top: "30%", right: "1%" },
  { top: "42%", right: "-1%" },
  { top: "54%", right: "2%" },
  { top: "66%", right: "-1%" },
  { top: "78%", right: "2%" },
  { top: "90%", right: "-1%" },
  { top: "8%", left: "2%" },
  { top: "92%", left: "4%" },
];

// Final page of the report - a static upsell/contact footer, not tied to
// any per-outlet data (aside from the faded logos reused from the cover
// page's "as featured on" strip).
function ClosingPage({
  topLogos,
}: {
  topLogos: { name: string; logoUrl: string | null }[];
}) {
  const logos = topLogos
    .filter((l) => l.logoUrl)
    .slice(0, CLOSING_LOGO_POSITIONS.length);

  return (
    <ReportPage className="relative bg-linear-to-br from-[#FDF2F8] via-white to-[#EFF6FF]">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {logos.map((logo, i) => (
          <img
            key={`${logo.name}-${i}`}
            src={logo.logoUrl as string}
            alt={`${logo.name} Logo`}
            className="absolute h-5 w-auto max-w-20 object-contain opacity-25 grayscale"
            style={CLOSING_LOGO_POSITIONS[i]}
          />
        ))}
      </div>

      <div className="relative flex-1 flex flex-col justify-center gap-6">
        <div className="rounded-3xl border-2 border-[#D34586]/25 bg-white/95 p-10">
          <h2 className="text-2xl font-bold text-[#0B163F] mb-8">
            Like What You See? Here&apos;s What Next.
          </h2>
          <div className="grid grid-cols-3 gap-10">
            <div>
              <h3 className="text-base font-bold text-[#0B163F] mb-3">
                Feature Your Press Release
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Congratulations! You&apos;ve released an important update for
                your company. This is the best opportunity to share the news
                with your friends and, even better, feature it on your
                website!
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0B163F] mb-3">
                Upgrade Your Press Release
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-3">
                If you&apos;re not already sending to our best distribution
                circuit, there&apos;s a good chance your press release can
                reach even more prestigious media outlets.
              </p>
              <p className="text-sm text-gray-500 leading-relaxed">
                If this interest you, contact us to upgrade your release and
                maximize the reach and effectiveness of your announcement!
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0B163F] mb-3">
                Send Your Next Release
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-3">
                Two is better than one. Always is better than once.
              </p>
              <p className="text-sm text-gray-500 leading-relaxed mb-3">
                Why stop at one update when your customers can learn so much
                more about your company?
              </p>
              <p className="text-sm text-gray-500 leading-relaxed">
                Send your next release and stay at the forefront of your
                customers&apos; mind.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border-2 border-[#1676BF]/25 bg-white/95 p-8 flex items-center gap-8">
          <img
            src="/logo/logo.png"
            alt="Zeest Media"
            className="h-14 w-auto object-contain"
          />
          <div>
            <p className="text-base font-bold text-[#0B163F]">
              Need help with any of the above?
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Contact us and we will get back to you swiftly.
            </p>
          </div>
        </div>
      </div>
    </ReportPage>
  );
}

function chunk<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
}

export default function ReportTemplate({
  settings,
  rows,
  visibleStats,
}: {
  settings: ReportSettings;
  rows: OutletRow[];
  visibleStats: VisibleStats;
}) {
  const topLogos = rows
    .filter((r) => r.logoUrl)
    .map((r) => ({ name: r.outletName, logoUrl: r.logoUrl ?? null }));

  const detailedRows = rows.filter((r) => Boolean(r.screenshotUrl));
  const linkOnlyRows = rows.filter((r) => !r.screenshotUrl);
  const linkPages = chunk(linkOnlyRows, LINKS_PER_PAGE);

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex flex-col items-center gap-8 py-2 w-max mx-auto">
        <CoverPage settings={settings} rows={rows} topLogos={topLogos} />

        {detailedRows.map((row) => (
          <OutletPage
            key={row.id}
            row={row}
            fallbackDate={settings.publishedDate}
            visibleStats={visibleStats}
          />
        ))}

        <h2 className="text-xl text-start font-bold text-[#0B163F]">
          Additional Placements
        </h2>

        {linkPages.map((pageRows, i) => {
          const start = detailedRows.length + i * LINKS_PER_PAGE + 1;
          const end = start + pageRows.length - 1;

          return (
            <LinkListPage
              key={`link-page-${i}`}
              rows={pageRows}
              rangeLabel={`${start}-${end} of ${rows.length}`}
            />
          );
        })}

        <ClosingPage topLogos={topLogos} />
      </div>
    </div>
  );
}
