export function cleanCompanyName(name: string): string {
  return name
    .replace(/\s*[\(\（][^)]*?publ[^)]*?[\)\）]\s*/gi, "")
    .replace(/\u00A0/g, " ")
    .trim();
}

const isSek = (currency?: string | null) => !currency || currency.toUpperCase() === "SEK";

/** Trade value in SEK, or null when it's a foreign-currency trade without an FX rate. */
export function tradeValueSek(t: { shares: number; price: number; currency?: string | null; valueSek?: number | null }): number | null {
  if (t.valueSek != null) return t.valueSek;
  return isSek(t.currency) ? t.shares * t.price : null;
}

/** Formats an amount in its own currency, e.g. "1 234 kr", "1 234 €", "1 234 US$". */
export function formatMoney(amount: number, currency?: string | null, decimals = false): string {
  const code = (currency || "SEK").toUpperCase();
  const fraction = decimals && amount % 1 !== 0 ? 2 : 0;
  try {
    return new Intl.NumberFormat("sv-SE", {
      style: "currency",
      currency: code,
      minimumFractionDigits: fraction,
      maximumFractionDigits: fraction,
    }).format(amount);
  } catch {
    // Unknown ISO code from the register — fall back to number + raw code.
    return `${new Intl.NumberFormat("sv-SE", { maximumFractionDigits: fraction }).format(amount)} ${code}`;
  }
}

const STOCKHOLM = "Europe/Stockholm";

/** Calendar day in Stockholm, as "YYYY-MM-DD". */
export function stockholmDay(d: Date | string): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: STOCKHOLM }).format(new Date(d));
}

// Finansinspektionen publishes Swedish local time. The API passes it on unchanged but marks
// it as UTC ("2026-12-17T12:06:42Z" means 12:06 in Sweden), so it must never be converted.

/** Calendar day a trade was published, as "YYYY-MM-DD". */
export function tradeDay(publishingDate: string): string {
  return publishingDate.slice(0, 10);
}

/** Time of day a trade was published, as "HH:MM". */
export function tradeClock(publishingDate: string): string {
  return publishingDate.slice(11, 16);
}

/** "Idag 14:05", "Igår 09:12" or "12 dec 16:40", in Swedish time. */
export function formatTradeTime(publishingDate: string): string {
  const d = new Date(publishingDate);
  if (Number.isNaN(d.getTime())) return "";
  const time = tradeClock(publishingDate);
  const day = tradeDay(publishingDate);
  const today = stockholmDay(new Date());
  if (day === today) return `Idag ${time}`;
  const yesterday = new Date(`${today}T00:00:00Z`);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  if (day === yesterday.toISOString().slice(0, 10)) return `Igår ${time}`;
  const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "UTC", day: "numeric", month: "short" })
    .format(d)
    .replace(/\.$/, "");
  return `${date} ${time}`;
}

/** Compact SEK amount: "12,3 Mkr", "1,4 mdkr", "640 tkr". */
export function formatCompactSek(v: number): string {
  const one = new Intl.NumberFormat("sv-SE", { maximumFractionDigits: 1 });
  // Thresholds sit just under each unit so 999 900 reads "1 Mkr", not "1000 tkr".
  if (v >= 999_950_000) return `${one.format(v / 1_000_000_000)} mdkr`;
  if (v >= 999_500) return `${one.format(v / 1_000_000)} Mkr`;
  if (v >= 1_000) return `${Math.round(v / 1_000)} tkr`;
  return `${Math.round(v)} kr`;
}

export type TradeKind = "buy" | "sell" | "other";

/** Buys (incl. subscribing for new shares) and sells. Allotments and the rest are "other". */
export function tradeKind(type: string): TradeKind {
  if (type === "Förvärv" || type === "Teckning") return "buy";
  if (type === "Avyttring") return "sell";
  return "other";
}

/** Short amount for narrow screens: "1,2 mdkr", "129 tkr". Other currencies stay in full. */
export function formatMoneyCompact(amount: number, currency?: string | null): string {
  return isSek(currency) ? formatCompactSek(amount) : formatMoney(amount, currency);
}
