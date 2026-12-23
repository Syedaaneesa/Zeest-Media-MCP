// Shared types for the Newsroom "Edit & Download Report" (super-admin only) feature.

import { extractDomain } from "./reportOutletLogos";

export type ReportTargetField =
  | "outletName"
  | "url"
  | "publishedDate"
  | "potentialViews"
  | "domainAuthority"
  | "globalRank"
  | "topCountry"
  | "ignore";

export const REPORT_TARGET_FIELDS: {
  value: ReportTargetField;
  label: string;
  required?: boolean;
}[] = [
  { value: "outletName", label: "Outlet Name", required: true },
  { value: "url", label: "Article URL", required: true },
  { value: "publishedDate", label: "Published Date" },
  { value: "potentialViews", label: "Potential Views" },
  { value: "domainAuthority", label: "Domain Authority" },
  { value: "globalRank", label: "Global Rank" },
  { value: "topCountry", label: "Top Country" },
  { value: "ignore", label: "Don't Import" },
];

export type ColumnMapping = Record<string, ReportTargetField>;

export type OutletRow = {
  id: string;
  outletName: string;
  url: string;
  publishedDate?: string | null;
  potentialViews?: number | null;
  domainAuthority?: number | null;
  globalRank?: string | null;
  topCountry?: string | null;
  logoUrl?: string | null;
  logoIsCustom?: boolean;
  screenshotUrl?: string | null;
};

export type ReportSettings = {
  issuerName: string;
  mediaContactName: string;
  website: string;
  headline: string;
  publishedDate: string;
  heroImageUrl: string;
  totalReach: number | null;
  totalPlacements: number | null;
  screenshotPageLimit: number;
};

export const DEFAULT_SCREENSHOT_PAGE_LIMIT = 10;

export type StoredReport = {
  slug: string;
  wpPostId?: number | null;
  settings: ReportSettings;
  rows: OutletRow[];
  columnMapping?: ColumnMapping | null;
  // The original spreadsheet the admin uploaded to build this report, kept
  // around so it can be offered as a direct "Export as Excel" download on
  // the public press-release page - the same file, not a regenerated one.
  sourceFileUrl?: string | null;
  sourceFileName?: string | null;
  updatedAt?: string;
};

export const emptySettings = (): ReportSettings => ({
  issuerName: "",
  mediaContactName: "",
  website: "",
  headline: "",
  publishedDate: "",
  heroImageUrl: "",
  totalReach: null,
  totalPlacements: null,
  screenshotPageLimit: DEFAULT_SCREENSHOT_PAGE_LIMIT,
});


export type VisibleStats = {
  potentialViews: boolean;
  domainAuthority: boolean;
  globalRank: boolean;
  topCountry: boolean;
};

export function computeVisibleStats(_rows: OutletRow[]): VisibleStats {
  return {
    potentialViews: true,
    domainAuthority: true,
    globalRank: true,
    topCountry: true,
  };
}

export const DEFAULT_POTENTIAL_VIEWS = 140_000_000; // "140M"
export const DEFAULT_DOMAIN_AUTHORITY = 59;
export const DEFAULT_GLOBAL_RANK = "6";
export const DEFAULT_TOP_COUNTRY = "US";

function normalizeOutletKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\[[^\]]*\]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

export type KnownOutletStats = {
  topCountry: string;
  potentialViews: number;
  domainAuthority: number;
  globalRank: number;
};

// Recurring wire outlets whose stats repeat across many press releases.
const KNOWN_OUTLET_STATS: Record<string, KnownOutletStats> = {
  yahoofinance: { topCountry: "US", potentialViews: 140_000_000, domainAuthority: 59, globalRank: 6 },
  yahoo: { topCountry: "US", potentialViews: 140_000_000, domainAuthority: 59, globalRank: 6 },
  businessinsider: { topCountry: "US", potentialViews: 2_100_000, domainAuthority: 94, globalRank: 658 },
  marketsinsider: { topCountry: "US", potentialViews: 2_100_000, domainAuthority: 94, globalRank: 658 },
  benzinga: { topCountry: "US", potentialViews: 1_600_000, domainAuthority: 86, globalRank: 16_697 },
  streetinsider: { topCountry: "US", potentialViews: 66_700, domainAuthority: 83, globalRank: 116_239 },
  advfn: { topCountry: "US", potentialViews: 22_000_000, domainAuthority: 82, globalRank: 15_453 },
  manilatimes: { topCountry: "US", potentialViews: 935_000, domainAuthority: 73, globalRank: 45_891 },
  themanilatimes: { topCountry: "US", potentialViews: 935_000, domainAuthority: 73, globalRank: 45_891 },
  globenewswire: { topCountry: "US", potentialViews: 2_300_000, domainAuthority: 59, globalRank: 10_670 },
};

export function resolveKnownOutletStats(
  outletName: string,
  url?: string | null
): KnownOutletStats | null {
  const normalizedName = normalizeOutletKey(outletName || "");
  const nameKey = Object.keys(KNOWN_OUTLET_STATS).find((key) =>
    normalizedName.includes(key)
  );
  if (nameKey) return KNOWN_OUTLET_STATS[nameKey];

  const domain = extractDomain(url);
  if (domain) {
    const normalizedDomain = normalizeOutletKey(domain);
    const domainKey = Object.keys(KNOWN_OUTLET_STATS).find((key) =>
      normalizedDomain.includes(key)
    );
    if (domainKey) return KNOWN_OUTLET_STATS[domainKey];
  }

  return null;
}


export function fillOutletStatDefaults(row: OutletRow): OutletRow {
  const knownStats = resolveKnownOutletStats(row.outletName, row.url);

  return {
    ...row,
    potentialViews:
      row.potentialViews ?? knownStats?.potentialViews ?? DEFAULT_POTENTIAL_VIEWS,
    domainAuthority:
      row.domainAuthority ?? knownStats?.domainAuthority ?? DEFAULT_DOMAIN_AUTHORITY,
    globalRank:
      row.globalRank ??
      (knownStats ? knownStats.globalRank.toLocaleString() : null) ??
      DEFAULT_GLOBAL_RANK,
    topCountry: row.topCountry ?? knownStats?.topCountry ?? DEFAULT_TOP_COUNTRY,
  };
}

export function formatCompactViews(value?: number | null): string | null {
  if (value === null || value === undefined) return null;

  const abbreviate = (num: number, suffix: string) => {
    const rounded = Math.round(num * 10) / 10;
    const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
    return `${text}${suffix}`;
  };

  if (Math.abs(value) >= 1_000_000) return abbreviate(value / 1_000_000, "M");
  if (Math.abs(value) >= 1_000) return abbreviate(value / 1_000, "K");
  return value.toLocaleString();
}
