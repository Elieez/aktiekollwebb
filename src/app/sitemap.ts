import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getStockIndexOrEmptyInBuild } from "@/lib/api/stock-index";
import { stockUrl } from "@/lib/stock-url";

// An hour, so a sitemap built while the backend was unreachable is soon replaced by the full one.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const stocks = await getStockIndexOrEmptyInBuild();
    const newestTrade = stocks.reduce<string | null>(
        (max, s) => (s.lastTradeDate && (!max || s.lastTradeDate > max) ? s.lastTradeDate : max),
        null
    );
    // Google uses lastModified only when it is true, so pages without a known date leave it out.
    // Only the day: the API marks Swedish local time as UTC, so the clock time would be off.
    const modified = (date: string | null) => (date ? { lastModified: date.slice(0, 10) } : {});

    return [
        { url: SITE_URL, ...modified(newestTrade) },
        { url: `${SITE_URL}/aktier` },
        { url: `${SITE_URL}/blankning` },
        { url: `${SITE_URL}/om` },
        { url: `${SITE_URL}/anvandarvillkor` },
        { url: `${SITE_URL}/integritetspolicy` },
        ...stocks.map((s) => ({ url: stockUrl(s.code), ...modified(s.lastTradeDate) })),
    ];
}
