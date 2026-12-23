// The actual downloadable PDF, built natively with @react-pdf/renderer
// instead of rasterizing the on-screen HTML/Tailwind preview
// (components/admin/report/ReportTemplate.tsx). That preview stays exactly
// as it was - this is a separate, PDF-native rendering of the same report
// data, using real vector text and directly-embedded images. No browser,
// no DOM, no canvas: this runs as plain Node.js code, which is what makes
// it safe on constrained hosting (e.g. a cPanel Node.js app) that can't run
// a headless Chromium instance.
import {
  Document,
  Page,
  View,
  Text,
  Image,
  Link,
  StyleSheet,
} from "@react-pdf/renderer";
import type { OutletRow, ReportSettings, VisibleStats } from "./reportTypes";
import { fillOutletStatDefaults, formatCompactViews } from "./reportTypes";
import { loadPdfImage, type PdfImageSource } from "./reportPdfImages";

export const PDF_PAGE_WIDTH = 1120;
export const PDF_PAGE_HEIGHT = 792;
const LINKS_PER_PAGE = 10;
const PAGE_SIZE = { width: `${PDF_PAGE_WIDTH}px`, height: `${PDF_PAGE_HEIGHT}px` };

// A large wire-distribution report can run into the hundreds of outlets,
// most of which fall back to a live favicon fetch for their logo (see
// lib/reportOutletLogos.ts). Loading every row's images with one big
// Promise.all fires all of those outbound HTTPS requests at once - for a
// ~900-row report that's upwards of a thousand simultaneous connections,
// which is enough to exhaust memory/sockets on a constrained host (a
// cPanel Node.js app) and crash the whole request instead of just skipping
// a slow image. Loading rows in small concurrent batches keeps this report
// working at any size, just a bit slower for very large ones.
const IMAGE_LOAD_CONCURRENCY = 8;

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  mapper: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (true) {
      const current = nextIndex++;
      if (current >= items.length) return;
      results[current] = await mapper(items[current], current);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) || 0 }, worker)
  );

  return results;
}

const COLOR = {
  navy: "#0B163F",
  navyTint: "#EEF1F8",
  pink: "#D34586",
  blue: "#1676BF",
  gray50: "#F9FAFB",
  gray100: "#F3F4F6",
  gray200: "#E5E7EB",
  gray300: "#D1D5DB",
  gray400: "#9CA3AF",
  gray500: "#6B7280",
  white: "#FFFFFF",
};

type PreparedRow = OutletRow & {
  logoImage: PdfImageSource | null;
  screenshotImage: PdfImageSource | null;
};

function formatNumber(value?: number | null): string | null {
  if (value === null || value === undefined) return null;
  return value.toLocaleString();
}

function chunk<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
}

const styles = StyleSheet.create({
  page: {
    padding: "40px",
    backgroundColor: COLOR.white,
    fontFamily: "Helvetica",
  },
  row: { flexDirection: "row" },
  column: { flexDirection: "column" },
  label: {
    fontSize: "12px",
    fontFamily: "Helvetica-Bold",
    color: COLOR.gray400,
    textTransform: "uppercase",
    letterSpacing: "1px",
  },
  pill: {
    backgroundColor: COLOR.navyTint,
    color: COLOR.navy,
    fontSize: "12px",
    fontFamily: "Helvetica-Bold",
    paddingVertical: "6px",
    paddingHorizontal: "14px",
    borderRadius: "999px",
    alignSelf: "flex-start",
    marginVertical: "10px",
  },
  statBox: {
    width: "100%",
    borderRadius: "12px",
    borderWidth: 1,
    borderColor: COLOR.gray100,
    backgroundColor: COLOR.gray50,
    padding: "12px",
    alignItems: "center",
  },
  statValue: {
    fontSize: "25px",
    fontFamily: "Helvetica-Bold",
    color: COLOR.pink,
  },
  statLabel: {
    fontSize: "14px",
    fontFamily: "Helvetica-Bold",
    color: COLOR.gray400,
    textTransform: "uppercase",
    marginTop: "4px",
  },
});

function StatBox({ label, value }: { label: string; value: string | null }) {
  if (value === null) return null;
  return (
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function CoverPage({
  settings,
  rows,
  heroImage,
  wordmark,
}: {
  settings: ReportSettings;
  rows: OutletRow[];
  heroImage: PdfImageSource | null;
  topLogos: PdfImageSource[];
  wordmark: PdfImageSource | null;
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
  const reach = settings.totalReach;
  const reachLabel =
    reach !== null && reach !== undefined ? `${formatReach(reach)}+` : "-";

  return (
    <Page size={PAGE_SIZE} style={styles.page}>
      {/* Body */}
      <View style={[styles.row, { flex: 1 }]}>
        {/* Left */}
        <View
          style={{
            flex: 1,
            marginRight: "32px",
            borderRadius: "24px",
            borderWidth: 1,
            borderColor: COLOR.gray100,
            backgroundColor: COLOR.gray50,
            padding: "32px",
            flexDirection: "column",
            alignItems: "flex-start",

          }}
        >
          <View style={[styles.column, { display: "flex", gap: "8px", alignItems: "flex-start", justifyContent: "flex-start" }]}>
            {wordmark ? (
              <Image
                src={{ data: wordmark.data, format: wordmark.format }}
                style={{ width: "260px", objectFit: "contain", alignSelf: "flex-start" }}
              />
            ) : (
              <Text style={{ fontSize: "16px", fontFamily: "Helvetica-Bold", color: COLOR.navy }}>
                ZEEST MEDIA
              </Text>
            )}
            <Text style={{ fontSize: "30px", fontFamily: "Helvetica-Bold", color: COLOR.navy }}>
              PRESS RELEASE
            </Text>
            <Text
              style={{
                fontSize: "20px",
                fontFamily: "Helvetica-Bold",
                color: COLOR.pink,
                marginTop: "4px",
              }}
            >
              DISTRIBUTION REPORT
            </Text>
            <Text style={{ fontSize: "14px", color: COLOR.gray500, marginTop: "8px" }}>
              Published: {settings.publishedDate || "-"}
            </Text>
          </View>

          <View style={{ flex: 1 }} />

          <View style={{ marginBottom: "20px" }}>
            <View style={{ marginBottom: "20px" }}>
              <Text style={[styles.label, { marginBottom: "4px" }]}>Issuer</Text>
              <Text style={{ fontSize: "18px", fontFamily: "Helvetica-Bold", color: COLOR.navy }}>
                {settings.issuerName || "-"}
              </Text>
            </View>
            <View style={{ marginBottom: "20px" }}>
              <Text style={[styles.label, { marginBottom: "4px" }]}>Media Contact</Text>
              <Text style={{ fontSize: "18px", fontFamily: "Helvetica-Bold", color: COLOR.navy }}>
                {settings.mediaContactName || "-"}
              </Text>
            </View>
            <View>
              <Text style={[styles.label, { marginBottom: "4px" }]}>Website</Text>
              <Text style={{ fontSize: "18px", fontFamily: "Helvetica-Bold", color: COLOR.blue }}>
                {settings.website || "-"}
              </Text>
            </View>
          </View>
        </View>

        {/* Right */}
        <View style={{ flex: 1, flexDirection: "column" }}>
          <View
            style={{
              flex: 3,
              marginBottom: "16px",
              borderRadius: "16px",
              backgroundColor: COLOR.gray100,
              position: "relative",
            }}
          >
            {heroImage && (
              <Image
                src={{ data: heroImage.data, format: heroImage.format }}
                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "16px" }}
              />
            )}

            {settings.headline && (
              <View
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: "#000000",
                  opacity: 0.72,
                  padding: "20px",
                  borderBottomLeftRadius: "16px",
                  borderBottomRightRadius: "16px",
                }}
              >
                <Text style={{ color: COLOR.white, fontSize: "18px", fontFamily: "Helvetica-Bold" }}>
                  {settings.headline}
                </Text>
              </View>
            )}
          </View>

          <View style={[styles.row, {flex: 1}]}>
            <View
              style={{
                flex: 1,
                marginRight: "16px",
                borderRadius: "16px",
                borderWidth: 1,
                borderColor: COLOR.gray100,
                backgroundColor: COLOR.gray100,
                paddingHorizontal: "16px",
                paddingVertical: "20px",
                alignItems: "center",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center"
              }}
            >
              <Text style={{ fontSize: "35px", fontFamily: "Helvetica-Bold", color: COLOR.pink }}>
                {reachLabel}
              </Text>
              <Text style={{ fontSize: "15px", color: COLOR.gray500, marginTop: "4px" }}>
                Potential Reach
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                marginRight: "16px",
                borderRadius: "16px",
                borderWidth: 1,
                borderColor: COLOR.gray100,
                backgroundColor: COLOR.gray100,
                paddingHorizontal: "16px",
                paddingVertical: "20px",
                alignItems: "center",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center"
              }}
            >
              <Text style={{ fontSize: "35px", fontFamily: "Helvetica-Bold", color: COLOR.blue }}>
                {formatReach(Number(placements))}+
              </Text>
              <Text style={{ fontSize: "15px", color: COLOR.gray500, marginTop: "4px" }}>
                Total Placements
              </Text>
            </View>
          </View>
        </View>
      </View>
    </Page>
  );
}

function OutletPdfPage({
  row,
  fallbackDate,
  visibleStats,
  wordmark,
}: {
  row: PreparedRow;
  fallbackDate: string;
  visibleStats: VisibleStats;
  wordmark: PdfImageSource | null;
}) {
  const publishedOn = row.publishedDate || fallbackDate || "-";
  const anyStatVisible =
    visibleStats.potentialViews ||
    visibleStats.domainAuthority ||
    visibleStats.globalRank ||
    visibleStats.topCountry;

  return (
    <Page size={PAGE_SIZE} style={styles.page}>
      {/* Body */}
      <View style={[styles.row, { flex: 1 }]}>
        <View
          style={{
            flex: 3,
            marginRight: "32px",
            borderRadius: "16px",
            borderWidth: 1,
            borderColor: COLOR.gray100,
            backgroundColor: COLOR.gray50,
            alignItems: "flex-start",
            justifyContent: "flex-start",
          }}
        >
          {row.screenshotImage ? (
            <Image
              src={{ data: row.screenshotImage.data, format: row.screenshotImage.format }}
              style={{ width: "100%", height: "100%", maxHeight: "600px", objectFit: "contain" }}
            />
          ) : (
            <Link
              src={row.url}
              style={{ textAlign: "center", padding: "24px", textDecoration: "none" }}
            >
              <Text style={{ fontSize: "14px", fontFamily: "Helvetica-Bold", color: COLOR.blue }}>
                View Article
              </Text>
              <Text style={{ fontSize: "10px", color: COLOR.gray400, marginTop: "6px" }}>
                {row.url}
              </Text>
            </Link>
          )}
        </View>

        <View style={{ flex: 2, flexDirection: "column", justifyContent: "flex-start", gap: '8px' }}>
          {row.logoImage ? (
            <View style={[styles.row, { alignItems: "flex-start" }]}>
              <Image
                src={{ data: row.logoImage.data, format: row.logoImage.format }}
                style={{ height: "70px", maxWidth: "250px", objectFit: "contain" }}
              />
              {/* <Text style={{ fontSize: "25px", fontFamily: "Helvetica-Bold", color: COLOR.navy, marginLeft: "8px" }}>
                {row.outletName}
              </Text> */}
            </View>
          ) : (
            <Link src={row.url} style={{ fontSize: "20px", fontFamily: "Helvetica-Bold", color: COLOR.navy, textDecoration: "none" }}>
              {row.outletName}
            </Link>
          )}

          <Text style={styles.pill}>Published On {publishedOn}</Text>

          <View>
            <Text style={[styles.label, { marginBottom: "8px" }]}>Article URL</Text>
            <Link src={row.url} style={{ fontSize: "14px", color: COLOR.blue, lineHeight: 1.5 }}>
              {row.url}
            </Link>
          </View>

          {anyStatVisible && (
            <View style={{ marginTop: "24px" }}>
              <View style={[styles.row, { marginBottom: "12px" }]}>
                {visibleStats.potentialViews && (
                  <View style={{ width: "48%", marginRight: "4%" }}>
                    <StatBox label="Potential Views" value={formatCompactViews(row.potentialViews)} />
                  </View>
                )}
                {visibleStats.topCountry && (
                  <View style={{ width: "48%" }}>
                    <StatBox label="Top Country" value={row.topCountry ?? null} />
                  </View>
                )}
              </View>
              <View style={styles.row}>
                {visibleStats.domainAuthority && (
                  <View style={{ width: "48%", marginRight: "4%" }}>
                    <StatBox label="Domain Authority" value={formatNumber(row.domainAuthority)} />
                  </View>
                )}
                {visibleStats.globalRank && (
                  <View style={{ width: "48%" }}>
                    <StatBox label="Global Rank" value={row.globalRank ?? null} />
                  </View>
                )}
              </View>
            </View>
          )}

        </View>
      </View>

      {/* Footer - hr + Zeest Media logo, matching the on-screen preview's
          page-end bar */}
      <View
        style={[
          styles.row,
          {
            alignItems: "center",
            marginTop: "24px",
            paddingTop: "16px",
            borderTopWidth: 1,
            borderTopColor: COLOR.gray100,
          },
        ]}
      >
        <View style={{ flex: 1, height: "1.1px", backgroundColor: COLOR.gray500 }} />
        {wordmark ? (
          <Image
            src={{ data: wordmark.data, format: wordmark.format }}
            style={{ width: "160px", height: "40px", objectFit: "contain", marginLeft: "16px" }}
          />
        ) : (
          <Text
            style={{
              fontSize: "12px",
              fontFamily: "Helvetica-Bold",
              color: COLOR.navy,
              marginLeft: "16px",
            }}
          >
            ZEEST MEDIA
          </Text>
        )}
      </View>
    </Page>
  );
}

function LinkListPdfPage({
  rows,
  rangeLabel,
  showHeading,
  wordmark,
}: {
  rows: PreparedRow[];
  rangeLabel: string;
  showHeading: boolean;
  wordmark: PdfImageSource | null;
}) {
  return (
    <Page size={PAGE_SIZE} style={styles.page}>
      {showHeading && (
        <Text
          style={{
            fontSize: "20px",
            fontFamily: "Helvetica-Bold",
            color: COLOR.navy,
            marginBottom: "24px",
          }}
        >
          Additional Placements
        </Text>
      )}

      <View style={{ flex: 1, justifyContent: "flex-start" }}>
        {rows.map((row) => (
          <Link
            key={row.id}
            src={row.url}
            style={[
              styles.row,
              {
                alignItems: "center",
                backgroundColor: COLOR.gray50,
                borderWidth: 1,
                borderColor: COLOR.gray100,
                borderRadius: "12px",
                paddingVertical: "12px",
                paddingHorizontal: "20px",
                marginBottom: "12px",
                textDecoration: "none",
              },
            ]}
          >
            {/* {row.logoImage && (
              <Image
                src={{ data: row.logoImage.data, format: row.logoImage.format }}
                style={{ width: "28px", height: "28px", objectFit: "contain", marginRight: "16px" }}
              />
            )} */}
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: "12px",
                  color: COLOR.blue,
                  marginTop: "2px",
                  maxLines: 1,
                  textOverflow: "ellipsis",
                }}
              >
                {row.url}
              </Text>
            </View>
            <Text style={{ fontSize: "14px", fontFamily: "Helvetica-Bold", color: COLOR.gray300 }}>{">"}</Text>
          </Link>
        ))}
      </View>

      {/* Footer - range pill + hr + Zeest Media logo, matching the
          on-screen preview's page-end bar */}
      <View
        style={[
          styles.row,
          {
            alignItems: "center",
            marginTop: "24px",
            paddingTop: "16px",
            borderTopWidth: 1,
            borderTopColor: COLOR.gray100,
          },
        ]}
      >
        <Text style={[styles.pill, { marginRight: "16px" }]}>{rangeLabel}</Text>
        <View style={{ flex: 1, height: "1.1px", backgroundColor: COLOR.gray500 }} />
        {wordmark ? (
          <Image
            src={{ data: wordmark.data, format: wordmark.format }}
            style={{ width: "160px", height: "40px", objectFit: "contain", marginLeft: "16px" }}
          />
        ) : (
          <Text
            style={{
              fontSize: "12px",
              fontFamily: "Helvetica-Bold",
              color: COLOR.navy,
              marginLeft: "16px",
            }}
          >
            ZEEST MEDIA
          </Text>
        )}
      </View>
    </Page>
  );
}

// Fixed scatter positions for the faded outlet logos behind the closing
// page's cards, mirroring the on-screen preview's CLOSING_LOGO_POSITIONS -
// a designed collage rather than random placement.
const CLOSING_LOGO_POSITIONS: { top: string; left?: string; right?: string }[] = [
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

// PDF-native version of the on-screen ClosingPage - same "Like What You
// See? Here's What Next." upsell/contact footer, using a solid tint instead
// of a CSS gradient since react-pdf has no gradient support.
function ClosingPdfPage({
  topLogos,
  wordmark,
}: {
  topLogos: PdfImageSource[];
  wordmark: PdfImageSource | null;
}) {
  const logos = topLogos.slice(0, CLOSING_LOGO_POSITIONS.length);

  return (
    <Page size={PAGE_SIZE} style={[styles.page, { backgroundColor: "#FDF3F8" }]}>
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
        {logos.map((logo, i) => (
          <Image
            key={i}
            src={{ data: logo.data, format: logo.format }}
            style={{
              position: "absolute",
              height: "20px",
              maxWidth: "80px",
              objectFit: "contain",
              opacity: 0.25,
              ...CLOSING_LOGO_POSITIONS[i],
            }}
          />
        ))}
      </View>

      <View style={{ flex: 1, flexDirection: "column", justifyContent: "center" }}>
        <View
          style={{
            borderWidth: 2,
            borderColor: COLOR.pink,
            borderRadius: "24px",
            backgroundColor: COLOR.white,
            padding: "40px",
            marginBottom: "24px",
          }}
        >
          <Text
            style={{
              fontSize: "20px",
              fontFamily: "Helvetica-Bold",
              color: COLOR.navy,
              marginBottom: "28px",
            }}
          >
            Like What You See? Here&#39;s What Next.
          </Text>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: "28px" }}>
              <Text
                style={{
                  fontSize: "13px",
                  fontFamily: "Helvetica-Bold",
                  color: COLOR.navy,
                  marginBottom: "10px",
                }}
              >
                Feature Your Press Release
              </Text>
              <Text style={{ fontSize: "11px", color: COLOR.gray500, lineHeight: 1.5 }}>
                Congratulations! You&#39;ve released an important update for your
                company. This is the best opportunity to share the news with
                your friends and, even better, feature it on your website!
              </Text>
            </View>
            <View style={{ flex: 1, marginRight: "28px" }}>
              <Text
                style={{
                  fontSize: "13px",
                  fontFamily: "Helvetica-Bold",
                  color: COLOR.navy,
                  marginBottom: "10px",
                }}
              >
                Upgrade Your Press Release
              </Text>
              <Text
                style={{
                  fontSize: "11px",
                  color: COLOR.gray500,
                  lineHeight: 1.5,
                  marginBottom: "8px",
                }}
              >
                If you&#39;re not already sending to our best distribution
                circuit, there&#39;s a good chance your press release can reach
                even more prestigious media outlets.
              </Text>
              <Text style={{ fontSize: "11px", color: COLOR.gray500, lineHeight: 1.5 }}>
                If this interest you, contact us to upgrade your release and
                maximize the reach and effectiveness of your announcement!
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: "13px",
                  fontFamily: "Helvetica-Bold",
                  color: COLOR.navy,
                  marginBottom: "10px",
                }}
              >
                Send Your Next Release
              </Text>
              <Text
                style={{
                  fontSize: "11px",
                  color: COLOR.gray500,
                  lineHeight: 1.5,
                  marginBottom: "8px",
                }}
              >
                Two is better than one. Always is better than once.
              </Text>
              <Text
                style={{
                  fontSize: "11px",
                  color: COLOR.gray500,
                  lineHeight: 1.5,
                  marginBottom: "8px",
                }}
              >
                Why stop at one update when your customers can learn so much
                more about your company?
              </Text>
              <Text style={{ fontSize: "11px", color: COLOR.gray500, lineHeight: 1.5 }}>
                Send your next release and stay at the forefront of your
                customers&#39; mind.
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.row,
            {
              borderWidth: 2,
              borderColor: COLOR.blue,
              borderRadius: "24px",
              backgroundColor: COLOR.white,
              padding: "28px",
              alignItems: "center",
            },
          ]}
        >
          {wordmark ? (
            <Image
              src={{ data: wordmark.data, format: wordmark.format }}
              style={{
                width: "100px",
                height: "44px",
                objectFit: "contain",
                marginRight: "24px",
              }}
            />
          ) : (
            <Text
              style={{
                fontSize: "16px",
                fontFamily: "Helvetica-Bold",
                color: COLOR.navy,
                marginRight: "24px",
              }}
            >
              ZEEST MEDIA
            </Text>
          )}
          <View>
            <Text style={{ fontSize: "14px", fontFamily: "Helvetica-Bold", color: COLOR.navy }}>
              Need help with any of the above?
            </Text>
            <Text style={{ fontSize: "12px", color: COLOR.gray500, marginTop: "4px" }}>
              Contact us and we will get back to you swiftly.
            </Text>
          </View>
        </View>
      </View>
    </Page>
  );
}

export async function buildReportPdfDocument(
  settings: ReportSettings,
  rows: OutletRow[],
  visibleStats: VisibleStats
) {
  const [preparedRows, heroImage, wordmark] = await Promise.all([
    mapWithConcurrency(rows, IMAGE_LOAD_CONCURRENCY, async (row): Promise<PreparedRow> => {
      const [logoImage, screenshotImage] = await Promise.all([
        loadPdfImage(row.logoUrl),
        loadPdfImage("/api/images?url="+row.screenshotUrl),
      ]);

      return { ...fillOutletStatDefaults(row), logoImage, screenshotImage };
    }),
    loadPdfImage("/api/images?url="+settings.heroImageUrl),
    loadPdfImage("/logo/logo.png"),
  ]);

  const topLogoCandidates = preparedRows.slice(0, 6).map((r) => r.logoImage);
  const topLogos = topLogoCandidates.filter(
    (logo): logo is PdfImageSource => logo !== null
  );

  // Wider pool (not just the cover page's first 6) so the closing page's
  // scatter has enough logos to fill its 12 positions.
  const closingLogos = preparedRows
    .map((r) => r.logoImage)
    .filter((logo): logo is PdfImageSource => logo !== null);

  const detailedRows = preparedRows.filter((r) => Boolean(r.screenshotImage));
  const linkOnlyRows = preparedRows.filter((r) => !r.screenshotImage);
  const linkPages = chunk(linkOnlyRows, LINKS_PER_PAGE);

  return (
    <Document>
      <CoverPage
        settings={settings}
        rows={rows}
        heroImage={heroImage}
        topLogos={topLogos}
        wordmark={wordmark}
      />

      {detailedRows.map((row) => (
        <OutletPdfPage
          key={row.id}
          row={row}
          fallbackDate={settings.publishedDate}
          visibleStats={visibleStats}
          wordmark={wordmark}
        />
      ))}

      {linkPages.map((pageRows, i) => {
        const start = detailedRows.length + i * LINKS_PER_PAGE + 1;
        const end = start + pageRows.length - 1;
        return (
          <LinkListPdfPage
            key={`link-page-${i}`}
            rows={pageRows}
            rangeLabel={`${start}–${end} of ${preparedRows.length}`}
            showHeading={i === 0}
            wordmark={wordmark}
          />
        );
      })}

      <ClosingPdfPage topLogos={closingLogos} wordmark={wordmark} />
    </Document>
  );
}
