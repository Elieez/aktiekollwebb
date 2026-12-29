// Search-engine texts and structured data for a stock page. Pure functions, so they are easy to test.

export interface StockSeoInput {
  companyName: string;
  /** Ticker as shown to people, e.g. "INVE B". */
  ticker: string;
  /** Absolute canonical URL of the page. */
  url: string;
  /** Reported insider buys and sells in the last 12 months. */
  buyCount: number;
  sellCount: number;
  /** Current short interest in percent; null when there is no data. */
  shortPercent?: number | null;
}

/** "Investor AB (INVE B) – insiderhandel & aktiekurs". The layout appends "– AktieKoll". */
export function stockTitle({ companyName, ticker }: Pick<StockSeoInput, "companyName" | "ticker">): string {
  const name = companyName === ticker ? ticker : `${companyName} (${ticker})`;
  return `${name} – insiderhandel & aktiekurs`;
}

const affarer = (n: number) => (n === 1 ? "1 insideraffär" : `${n} insideraffärer`);

/** One sentence with this company's own figures. Also shown on the page. */
export function stockSummary({ companyName, buyCount, sellCount }: Pick<StockSeoInput, "companyName" | "buyCount" | "sellCount">): string {
  const total = buyCount + sellCount;
  return total === 0
    ? `Inga köp eller sälj av insiders i ${companyName} har rapporterats det senaste året.`
    : `${affarer(total)} i ${companyName} det senaste året: ${buyCount} köp och ${sellCount} sälj.`;
}

export function stockDescription(s: StockSeoInput): string {
  const short =
    s.shortPercent != null && s.shortPercent > 0
      ? ` Blankning ${new Intl.NumberFormat("sv-SE", { maximumFractionDigits: 2 }).format(s.shortPercent)} %.`
      : "";
  return `${stockSummary(s)}${short} Se insynshandel, kursgraf och blankning för ${s.ticker}.`;
}

export function stockJsonLd(s: StockSeoInput, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": s.url,
        url: s.url,
        name: stockTitle(s),
        description: stockDescription(s),
        inLanguage: "sv-SE",
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@type": "Corporation", name: s.companyName, tickerSymbol: s.ticker },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Insideraffärer", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Aktier", item: `${siteUrl}/aktier` },
          { "@type": "ListItem", position: 3, name: s.companyName, item: s.url },
        ],
      },
    ],
  };
}

/** Tells Google the site's name and publisher. Goes on the home page. */
export function siteJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: "AktieKoll",
        alternateName: "aktiekoll.com",
        inLanguage: "sv-SE",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "AktieKoll",
        url: `${siteUrl}/`,
        logo: `${siteUrl}/icon.png`,
      },
    ],
  };
}

/** Company names come from outside, so "<" is escaped to keep them from closing the script tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
