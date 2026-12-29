import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { hasTicker, stockUrl, tickerCode } from "@/lib/stock-url";
import { getTradedSymbols } from "@/lib/api/insider-trades";
import { getMostShorted } from "@/lib/api/short-positions";

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const now = new Date();
    const staticPages: MetadataRoute.Sitemap = [
        { url: SITE_URL,                         lastModified: now, changeFrequency: "daily",   priority: 1 },
        { url: `${SITE_URL}/blankning`,           lastModified: now, changeFrequency: "daily",   priority: 0.9 },
        { url: `${SITE_URL}/om`,                 lastModified: now, changeFrequency: "monthly", priority: 0.6 },
        { url: `${SITE_URL}/anvandarvillkor`,    lastModified: now, changeFrequency: "yearly",  priority: 0.2 },
        { url: `${SITE_URL}/integritetspolicy`,  lastModified: now, changeFrequency: "yearly",  priority: 0.2 },
    ];

    // Stock pages are the main search-engine landing pages ("insiderhandel <bolag>").
    // If the backend is unavailable we still serve the static part of the sitemap.
    const symbols = (await getTradedSymbols().catch(() => [])).filter((s) => hasTicker(s.symbol));
    const stockPages: MetadataRoute.Sitemap = symbols.map((s) => ({
        url: stockUrl(s.symbol),
        lastModified: new Date(s.lastTradeDate),
        changeFrequency: "daily",
        priority: 0.8,
    }));

    // Shorted stocks may lack insider trades; add them unless already listed. Errors -> skip.
    const seen = new Set(symbols.map((s) => tickerCode(s.symbol)));
    const shorted = await getMostShorted("highest", 100);
    const shortedPages: MetadataRoute.Sitemap = [];
    for (const item of shorted?.items ?? []) {
        if (!hasTicker(item.symbol)) continue;
        const symbol = tickerCode(item.symbol);
        if (seen.has(symbol)) continue;
        seen.add(symbol);
        shortedPages.push({
            url: stockUrl(symbol),
            lastModified: now,
            changeFrequency: "daily",
            priority: 0.7,
        });
    }

    return [...staticPages, ...stockPages, ...shortedPages];
}
