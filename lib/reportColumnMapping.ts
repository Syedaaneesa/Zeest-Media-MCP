import { ColumnMapping, ReportTargetField } from "./reportTypes";

// Different analytics/outlet exports name their columns differently
// ("Outlet" vs "Publication" vs "Media Name", "URL" vs "Link" vs "Article Link"...).
// This normalizes a header string and matches it against known aliases so the
// mapping step can be pre-filled automatically; the admin can still override
// every column manually in the UI.

function normalizeHeader(header: string): string {
  return header
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

const FIELD_ALIASES: Record<Exclude<ReportTargetField, "ignore">, string[]> = {
  outletName: [
    "outlet",
    "outletname",
    "publication",
    "publicationname",
    "medianame",
    "mediaoutlet",
    "sitename",
    "site",
    "source",
    "name",
    "publisher",
    "channel",
  ],
  url: [
    "url",
    "link",
    "articleurl",
    "articlelink",
    "sourceurl",
    "pressreleaseurl",
    "prurl",
    "permalink",
    "webpage",
    "webaddress",
  ],
  publishedDate: [
    "publisheddate",
    "date",
    "publishedon",
    "datepublished",
    "publicationdate",
    "pubdate",
  ],
  potentialViews: [
    "potentialviews",
    "views",
    "reach",
    "potentialreach",
    "estimatedviews",
    "estimatedreach",
    "audience",
    "impressions",
    "monthlyviews",
    "monthlyvisitors",
  ],
  domainAuthority: [
    "domainauthority",
    "da",
    "authority",
    "domainscore",
    "moz da",
    "mozda",
  ],
  globalRank: [
    "globalrank",
    "rank",
    "alexarank",
    "siterank",
    "worldrank",
  ],
  topCountry: [
    "topcountry",
    "country",
    "audiencecountry",
    "primarycountry",
    "region",
  ],
};

export function autoDetectColumnMapping(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {};

  headers.forEach((header) => {
    const normalized = normalizeHeader(header);
    let matchedField: ReportTargetField = "ignore";

    (Object.keys(FIELD_ALIASES) as (keyof typeof FIELD_ALIASES)[]).forEach(
      (field) => {
        if (matchedField !== "ignore") return;

        const aliases = FIELD_ALIASES[field];

        if (aliases.some((alias) => normalizeHeader(alias) === normalized)) {
          matchedField = field;
        }
      }
    );

    mapping[header] = matchedField;
  });

  return mapping;
}

export function hasMappedField(
  mapping: ColumnMapping,
  field: ReportTargetField
): boolean {
  return Object.values(mapping).includes(field);
}
