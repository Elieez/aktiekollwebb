// Which stocks we show search engines and list on /aktier.

export interface ListedStock {
  /** Code as the API stores it, e.g. "INVE-B". */
  code: string;
  name: string;
  /** Publishing time of the latest insider trade; null for stocks listed only for their shorts. */
  lastTradeDate: string | null;
}

const baseCode = (symbol: string) => symbol.trim().toUpperCase().replace(/\.ST$/, "");

/**
 * Real companies that have insider trades or reported shorts, sorted by name.
 * The trade register also holds bonds, rights and misspelt tickers ("ADSLTC 8.25 11/08/25",
 * "ALIFBSEK"). Their pages don't exist, so only symbols found among the companies are kept.
 */
export function buildStockIndex(
  companies: { code: string; name: string }[],
  traded: { symbol: string; lastTradeDate: string }[],
  shortedSymbols: (string | null)[] = []
): ListedStock[] {
  const byCode = new Map(companies.map((c) => [baseCode(c.code), c]));
  const out = new Map<string, ListedStock>();

  const add = (symbol: string, lastTradeDate: string | null) => {
    const code = baseCode(symbol);
    const company = byCode.get(code);
    if (!company) return;
    const known = out.get(code)?.lastTradeDate ?? null;
    const latest = known && (!lastTradeDate || known > lastTradeDate) ? known : lastTradeDate;
    out.set(code, { code, name: company.name, lastTradeDate: latest });
  };

  for (const t of traded) add(t.symbol, t.lastTradeDate);
  for (const s of shortedSymbols) if (s) add(s, null);

  return [...out.values()].sort((a, b) => a.name.localeCompare(b.name, "sv") || a.code.localeCompare(b.code));
}

/** Groups by first letter, Swedish order. Names starting with anything else go under "0–9". */
export function groupByLetter(stocks: ListedStock[]): { letter: string; stocks: ListedStock[] }[] {
  const groups = new Map<string, ListedStock[]>();
  for (const s of stocks) {
    const first = s.name.trim().charAt(0).toUpperCase();
    const letter = /[A-ZÅÄÖ]/.test(first) ? first : "0–9";
    groups.set(letter, [...(groups.get(letter) ?? []), s]);
  }
  return [...groups.entries()]
    .map(([letter, list]) => ({ letter, stocks: list }))
    .sort((a, b) => (a.letter === "0–9" ? -1 : b.letter === "0–9" ? 1 : a.letter.localeCompare(b.letter, "sv")));
}
