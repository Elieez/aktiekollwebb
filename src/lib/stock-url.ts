import { SITE_URL } from "@/lib/site";

// The one place that decides what a stock link and a ticker look like.
// The backend builds the same links in AktieKoll/Extensions/StockLinks.cs.

/** Ticker as stored in the backend: "inve-b", "INVE B" and "INVE-B.ST" all give "INVE-B". */
export function tickerCode(symbol: string): string {
  return symbol.trim().toUpperCase().replace(/\.ST$/, "").replace(/\s+/g, "-");
}

/** Ticker as shown to people: "INVE-B.ST" gives "INVE B". */
export function displayTicker(symbol: string): string {
  return tickerCode(symbol).replace(/-/g, " ");
}

/** Symbol at Yahoo Finance. Stockholm is assumed unless another exchange is given. */
export function yahooTicker(symbol: string): string {
  const code = tickerCode(symbol);
  return code.includes(".") ? code : `${code}.ST`;
}

/** Path to the stock page: "INVE-B.ST" gives "/aktier/inve-b". */
export function stockPath(symbol: string): string {
  return `/aktier/${encodeURIComponent(tickerCode(symbol).toLowerCase())}`;
}

/** True when the backend matched the trade to a listed company. */
export function hasTicker(symbol?: string | null): symbol is string {
  return !!symbol?.trim() && symbol !== "UNRESOLVED";
}

/** Path to the stock page, or undefined when the trade has no known ticker. */
export function stockHref(symbol?: string | null): string | undefined {
  return hasTicker(symbol) ? stockPath(symbol) : undefined;
}

/** Full public address of the stock page. */
export function stockUrl(symbol: string): string {
  return `${SITE_URL}${stockPath(symbol)}`;
}
