import Page from "@/components/Page";
import YahooFinance from "yahoo-finance2";
import StockChart from "@/components/StockChart";
import TradesList from "@/components/TradesList";
import PieChart from "@/components/PieChart";
import PanelHeader from "@/components/PanelHeader";
import Link from "next/link";
import FollowButton from "@/components/FollowButton";
import { cleanCompanyName } from "@/lib/utils";
import { displayTicker, stockPath, tickerCode, yahooTicker } from "@/lib/stock-url";
import { notFound, permanentRedirect } from "next/navigation";
import {
  getCompanyTradesCountBuy,
  getCompanyTradesCountSell,
  getInsiderTradesBySymbol,
} from "@/lib/api/insider-trades";
import { getCompanyByCode } from "@/lib/api/companies";
import { getCompanyShorts } from "@/lib/api/short-positions";
import ShortInterestSection from "@/components/ShortInterestSection";

const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

interface PageProps {
  params: Promise<{ symbol: string }>;
}

interface ChartQuote {
  date?: string | number | Date;
  close: number;
}

export async function generateMetadata({ params }: PageProps) {
  const { symbol } = await params;
  const ticker = displayTicker(symbol);
  return {
    title: `${ticker} – Insiderhandel & Aktiedata`,
    description: `Se insidertransaktioner, kursutveckling och handelsaktivitet för ${ticker} på Stockholmsbörsen.`,
    alternates: { canonical: stockPath(symbol) },
  };
}

// The chart marks a year of trades; the list below it starts with the latest ten.
const CHART_TRADES = 100;
const LIST_TRADES = 10;

const SYMBOL_RE = /^[A-Za-z0-9.\-]{1,20}$/;

/** Everything the page needs, or null if the quote can't be loaded. */
async function loadStock(yahooSymbol: string, cleanSymbol: string) {
  try {
    const end = new Date();
    const start = new Date();
    start.setFullYear(end.getFullYear() - 1);
    const query = `days=365&symbol=${encodeURIComponent(cleanSymbol)}`;

    const [quote, chartRes, trades, companyData, companyTradeCountsBuy, companyTradeCountsSell, shorts] =
      await Promise.all([
        yahooFinance.quote(yahooSymbol),
        yahooFinance.chart(yahooSymbol, { period1: start, period2: end, interval: "1d" }).catch(() => null),
        getInsiderTradesBySymbol(cleanSymbol, 0, CHART_TRADES).catch(() => []),
        getCompanyByCode(cleanSymbol).catch(() => null),
        getCompanyTradesCountBuy(query).catch(() => []),
        getCompanyTradesCountSell(query).catch(() => []),
        getCompanyShorts(cleanSymbol).catch(() => null),
      ]);

    return { quote, chartRes, trades, companyData, companyTradeCountsBuy, companyTradeCountsSell, shorts };
  } catch {
    return null;
  }
}

export default async function StockPage({ params }: PageProps) {
  const { symbol } = await params;

  if (!SYMBOL_RE.test(symbol)) {
    return notFound();
  }

  // One address per stock: /aktier/INVE-B and /aktier/inve-b.st go to /aktier/inve-b
  const path = stockPath(symbol);
  if (path !== `/aktier/${symbol}`) permanentRedirect(path);

  const cleanSymbol = tickerCode(symbol);
  const yahooSymbol = yahooTicker(symbol);

  const stock = await loadStock(yahooSymbol, cleanSymbol);
  if (!stock?.quote?.regularMarketPrice) {
    return notFound();
  }
  const { quote, chartRes, trades, companyData, companyTradeCountsBuy, companyTradeCountsSell, shorts } = stock;

  const rawCompanyName = quote.longName || quote.shortName || displayTicker(symbol);
  const companyName = cleanCompanyName(rawCompanyName);

  const companyDbId = companyData?.id ?? 0;

  const chartData = (chartRes && Array.isArray(chartRes.quotes) && chartRes.quotes.length > 0)
    ? (chartRes.quotes as ChartQuote[]).map((q) => ({
        date: q.date ? new Date(q.date).toISOString().split('T')[0] : '',
        close: q.close,
      }))
    : [];

  const buyCount = companyTradeCountsBuy.reduce((n, c) => n + c.transactionCount, 0);
  const sellCount = companyTradeCountsSell.reduce((n, c) => n + c.transactionCount, 0);

  const companyTradeCounts = [buyCount, sellCount];
  const hasTransactions = trades.length > 0;

  const priceChange = quote.regularMarketChangePercent;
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
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
        <nav aria-label="Brödsmulor" className="text-[14px] text-muted">
          <Link href="/" className="hover:text-ink hover:underline hover:underline-offset-4">
            Insideraffärer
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
              <span className="rounded-md bg-bg3 px-1.5 py-0.5 text-[13px] font-medium text-ink">{displayTicker(symbol)}</span>
              Stockholmsbörsen
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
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
              <p className="text-[15px] font-medium text-ink">Ingen kursgraf för {displayTicker(symbol)}</p>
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
      </div>
    </Page>
  );
}

export const revalidate = 300;