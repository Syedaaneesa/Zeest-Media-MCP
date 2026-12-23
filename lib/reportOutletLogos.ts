function normalizeOutletName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\[[^\]]*\]/g, "") // drop "[KTLA 5]" style suffixes
    .replace(/[^a-z0-9]/g, "");
}

const KNOWN_OUTLET_LOGOS: Record<string, string> = {
  yahoofinance: "/pr-com/Yahoo-Finance.webp",
  yahoo: "/pr-com/yahooFinance.png",
  businessinsider: "/pr-com/businessInsider.png",
  marketsinsider: "/pr-com/businessInsider.png",
  benzinga: "/pr-com/benzinga.png",
  streetinsider: "/pricing/streetinsider-logo.png",
  bloomberg: "/pr-com/Bloomberg.png",
  bloombergterminal: "/pr-com/Bloomberg.png",
  marketwatch: "/pr-com/marketwatch.png",
  digitaljournal: "/pr-com/digital-journel.png",
  apnews: "/pr-com/ap-news.png",
  associatedpress: "/pr-com/ap-news.png",
  applenews: "/pr-com/appleNews.png",
  nbcnews: "/pr-com/nbcNews.png",
  abcnews: "/pr-com/abcNews.png",
  foxnews: "/pr-com/fox-news.png",
  googlenews: "/pr-com/google-news.png",
  msn: "/pr-com/msn.svg",
  usatoday: "/pr-com/usatoday.png",
  nasdaq: "/pr-com/nasdaq.png",
  forbes: "/pr-com/forbes.png",
  dowjones: "/pr-com/dow-jones.png",
  financialpost: "/pricing/financial-post.png",
  lexisnexis: "/pricing/lexisnexis.png",
  wallstreetjournal: "/pricing/TWSJ.png",
  thewallstreetjournal: "/pricing/TWSJ.png",
  barchart: "/pricing/barchart.png",
  thomsonreuters: "/pricing/thomsun-reuters.png",
  reuters: "/pricing/thomsun-reuters.png",
  advfn: "/crypto/advfn.png",
  manilatimes: "/crypto/manila-logo-header-web-new.webp",
  themanilatimes: "/crypto/manila-logo-header-web-new.webp",
  zeestmedia: "/logo/logo.png",
  moomoo: "/crypto/AMB.svg",
  cbinsights: "/pricing/C-Chart.svg",
};

export function extractDomain(url?: string | null): string | null {
  if (!url) return null;

  try {
    const withProtocol = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    const hostname = new URL(withProtocol).hostname;

    return hostname.replace(/^www\./i, "");
  } catch {
    return null;
  }
}

export function resolveOutletLogo(
  outletName: string,
  url?: string | null
): { logoUrl: string | null; source: "known" | "favicon" | "none" } {
  const normalized = normalizeOutletName(outletName);

  const knownKey = Object.keys(KNOWN_OUTLET_LOGOS).find((key) =>
    normalized.includes(key)
  );

  if (knownKey) {
    return { logoUrl: KNOWN_OUTLET_LOGOS[knownKey], source: "known" };
  }

  const domain = extractDomain(url);

  if (domain) {
    return {
      logoUrl: `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
      source: "favicon",
    };
  }

  return { logoUrl: null, source: "none" };
}
