import { cache } from "react";
import type { Metadata } from "next";
import Page from "@/components/Page";
import JsonLd from "@/components/JsonLd";
import YahooFinance from "yahoo-finance2";
import StockChart from "@/components/StockChart";
import TradesList from "@/components/TradesList";
import PieChart from "@/components/PieChart";
import PanelHeader from "@/components/PanelHeader";
import Link from "next/link";
import FollowButton from "@/components/FollowButton";
import { cleanCompanyName } from "@/lib/utils";
import { notFound, permanentRedirect } from "next/navigation";
import {
  getCompanyTradesCountBuy,
  getCompanyTradesCountSell,
  getInsiderTradesBySymbol,
} from "@/lib/api/insider-trades";
import { getCompanyByCode } from "@/lib/api/companies";
import { getCompanyShorts } from "@/lib/api/short-positions";
import { orIfMissing } from "@/lib/api/errors";
import { getStockIndex } from "@/lib/api/stock-index";
import { SITE_URL } from "@/lib/site";
import { stockDescription, stockJsonLd, stockSummary, stockTitle } from "@/lib/stock-seo";
import { displayTicker, stockPath, stockUrl, tickerCode, yahooTicker } from "@/lib/stock-url";
import ShortInterestSection from "@/components/ShortInterestSection";

const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

interface PageProps {
  params: Promise<{ symbol: string }>;
}

interface ChartQuote {
  date?: string | number | Date;
  close: number;
}

// The chart marks a year of trades; the list below it starts with the latest ten.
const CHART_TRADES = 100;
const LIST_TRADES = 10;

const SYMBOL_RE = /^[A-Za-z0-9.\-]{1,20}$/;

/** Our code for the stock in the address, after sending odd spellings to its one address. */
function codeFromParam(symbol: string): string {
  if (!SYMBOL_RE.test(symbol)) notFound();
  // /aktier/INVE-B and /aktier/inve-b.st go to /aktier/inve-b
  const path = stockPath(symbol);
  if (path !== `/aktier/${symbol}`) permanentRedirect(path);
  return tickerCode(symbol);
}

// An empty list means: build no stock pages up front, but cache each one after its first visit.
// Without this every visit, and every visit from Google, waits for fresh quotes.
export function generateStaticParams() {
  return [];
}

/**
 * Everything the page needs, or null if there is no such stock.
 *
 * The page stands on our own data, so a missing quote only hides the price. If our backend fails
 * this throws: a "not found" would make Google drop the page, while an error makes it come back later.
 */
const loadStock = cache(async (cleanSymbol: string) => {
  const yahooSymbol = yahooTicker(cleanSymbol);
  const end = new Date();
  const start = new Date();
  start.setFullYear(end.getFullYear() - 1);
  const query = `days=365&symbol=${encodeURIComponent(cleanSymbol)}`;

  const [quote, chartRes, trades, companyData, countsBuy, countsSell, shorts] = await Promise.all([
    yahooFinance.quote(yahooSymbol).catch(() => null),
    yahooFinance.chart(yahooSymbol, { period1: start, period2: end, interval: "1d" }).catch(() => null),
    getInsiderTradesBySymbol(cleanSymbol, 0, CHART_TRADES).catch(orIfMissing([])),
    getCompanyByCode(cleanSymbol).catch(orIfMissing(null)),
    getCompanyTradesCountBuy(query).catch(orIfMissing([])),
    getCompanyTradesCountSell(query).catch(orIfMissing([])),
    getCompanyShorts(cleanSymbol),
  ]);

  const hasQuote = !!quote?.regularMarketPrice;
  if (!hasQuote && !companyData) return null;

  const companyName = cleanCompanyName(quote?.longName || quote?.shortName || companyData?.name || displayTicker(cleanSymbol));
  const buyCount = countsBuy.reduce((n, c) => n + c.transactionCount, 0);
  const sellCount = countsSell.reduce((n, c) => n + c.transactionCount, 0);

  return {
    quote: hasQuote ? quote : null,
    chartRes, trades, companyData, shorts, companyName, buyCount, sellCount,
    seo: {
      companyName,
      ticker: displayTicker(cleanSymbol),
      url: stockUrl(cleanSymbol),
      buyCount,
      sellCount,
      shortPercent: shorts?.positionPercent,
    },
  };
});

/** Other companies with recent insider trades, so visitors and crawlers can move on from here. */
async function getRecentStocks(exceptCode: string) {
  const index = await getStockIndex().catch(() => []);
  return index
    .filter((s) => s.lastTradeDate && s.code !== exceptCode)
    .sort((a, b) => b.lastTradeDate!.localeCompare(a.lastTradeDate!))
    .slice(0, 9);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { symbol } = await params;
  const stock = await loadStock(codeFromParam(symbol));
  if (!stock) notFound();

  const title = stockTitle(stock.seo);
  const description = stockDescription(stock.seo);
  return {
    title,
    description,
    alternates: { canonical: stock.seo.url },
    // Set here because the layout's sharing texts describe the site, not the stock.
    openGraph: { type: "website", locale: "sv_SE", siteName: "AktieKoll", url: stock.seo.url, title, description },
    twitter: { card: "summary", title, description },
  };
}

export default async function StockPage({ params }: PageProps) {
  const { symbol } = await params;
  const cleanSymbol = codeFromParam(symbol);

  const [stock, recentStocks] = await Promise.all([
    loadStock(cleanSymbol),
    getRecentStocks(cleanSymbol),
  ]);
  if (!stock) {
    return notFound();
  }
  const { quote, chartRes, trades, companyData, companyName, buyCount, sellCount, shorts, seo } = stock;

  const companyDbId = companyData?.id ?? 0;

  const chartData = (chartRes && Array.isArray(chartRes.quotes) && chartRes.quotes.length > 0)
    ? (chartRes.quotes as ChartQuote[]).map((q) => ({
        date: q.date ? new Date(q.date).toISOString().split('T')[0] : '',
        close: q.close,
      }))
    : [];

  const companyTradeCounts = [buyCount, sellCount];
  const hasTransactions = trades.length > 0;

  const priceChange = quote?.regularMarketChangePercent;
  const isPositive = typeof priceChange === 'number' && priceChange > 0;
  const isNegative = typeof priceChange === 'number' && priceChange < 0;


  const legend = [
    { label: "Köp", cls: "bg-buy" },
    { label: "Sälj", cls: "bg-sell" },
    { label: "Teckning", cls: "bg-info" },
    { label: "Tilldelning", cls: "bg-faint" },
  ];

  return (
    <Page>
      <JsonLd data={stockJsonLd(seo, SITE_URL)} />
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
        <nav aria-label="Brödsmulor" className="text-[14px] text-muted">
          <Link href="/" className="hover:text-ink hover:underline hover:underline-offset-4">
            Insideraffärer
          </Link>
          <span aria-hidden className="mx-2 text-faint">/</span>
          <Link href="/aktier" className="hover:text-ink hover:underline hover:underline-offset-4">
            Aktier
          </Link>
          <span aria-hidden className="mx-2 text-faint">/</span>
          <span className="text-ink">{companyName}</span>
        </nav>

        {/* Stock header */}
        <section className="panel flex flex-col gap-5 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
            <h1 className="headline text-[clamp(26px,3vw,34px)] text-ink">
              {companyName}
            </h1>
            <p className="mt-1 flex items-center gap-2 text-[14px] text-muted">
              <span className="rounded-md bg-bg3 px-1.5 py-0.5 text-[13px] font-medium text-ink">{seo.ticker}</span>
              Stockholmsbörsen
            </p>
            <p className="mt-3 max-w-[60ch] text-[14px] text-muted">{stockSummary(seo)}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {quote && (
              <div className="text-left sm:text-right">
                <p className="font-mono text-[28px] font-medium leading-none text-ink">
                  {quote.regularMarketPrice?.toLocaleString('sv-SE')}
                  <span className="ml-1.5 text-[15px] font-medium text-muted">{quote.currency}</span>
                </p>
                {typeof priceChange === 'number' && (
                  <p className={`mt-1.5 font-mono text-[14px] font-medium ${
                    isPositive ? 'text-buy' : isNegative ? 'text-sell' : 'text-muted'
                  }`}>
                    {isPositive ? '▲ +' : isNegative ? '▼ ' : ''}
                    {priceChange.toLocaleString('sv-SE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} % idag
                  </p>
                )}
              </div>
            )}
            <FollowButton companyId={companyDbId} companyName={companyName} />
          </div>
        </section>

        {/* Chart + buy/sell split */}
        <section className="panel overflow-hidden" aria-labelledby="kurs">
          <PanelHeader id="kurs" title="Kurs senaste året" note="Prickarna visar dagar med insideraffärer">
            {hasTransactions && (
              <ul className="hidden shrink-0 flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted sm:flex">
                {legend.map((l) => (
                  <li key={l.label} className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${l.cls}`} aria-hidden />
                    {l.label}
                  </li>
                ))}
              </ul>
            )}
          </PanelHeader>
          {chartData.length > 0 ? (
            <div className="flex flex-col md:flex-row md:items-stretch">
              <div className={`${hasTransactions ? 'md:flex-1' : 'w-full'} h-72 border-b border-border p-4 sm:h-96 md:h-112 md:border-b-0 ${hasTransactions ? 'md:border-r' : ''}`}>
                <StockChart data={chartData} trades={trades} />
              </div>
              {hasTransactions && (
                <div className="flex shrink-0 items-center justify-center py-6 md:w-60 md:py-0">
                  <PieChart data={companyTradeCounts} />
                </div>
              )}
            </div>
          ) : (
            <div className="flex h-72 flex-col items-center justify-center gap-1 px-6 text-center">
              <p className="text-[15px] font-medium text-ink">Ingen kursgraf för {seo.ticker}</p>
              <p className="text-[14px] text-muted">Kurshistoriken gick inte att hämta. Affärerna nedan gäller fortfarande.</p>
            </div>
          )}
        </section>

        <TradesList
          trades={trades.slice(0, LIST_TRADES)}
          enablePagination
          symbol={cleanSymbol}
          variant="stock"
          title={`Insideraffärer i ${companyName}`}
        />

        <ShortInterestSection data={shorts} />

        {recentStocks.length > 0 && (
          <section className="panel overflow-hidden" aria-labelledby="fler">
            <PanelHeader
              id="fler"
              title="Fler bolag med insideraffärer"
              note="Senast rapporterade"
              link={{ href: "/aktier", label: "Alla aktier" }}
            />
            <ul className="grid gap-x-6 px-4 py-2 sm:grid-cols-3 sm:px-5">
              {recentStocks.map((s) => (
                <li key={s.code}>
                  <Link
                    href={stockPath(s.code)}
                    prefetch={false}
                    className="block truncate py-2 text-[14px] text-ink hover:underline hover:underline-offset-4"
                  >
                    {cleanCompanyName(s.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Page>
  );
}

export const revalidate = 300;