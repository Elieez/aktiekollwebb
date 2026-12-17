import Page from "@/components/Page";
import TradesCount from "@/components/TradesCount";
import TradesList from "@/components/TradesList";
import BigTradesList from "@/components/BigTradesList";
import Hero from "@/components/Hero";
import TodayPanel from "@/components/TodayPanel";
import MostShortedCard from "@/components/MostShortedCard";
import { getMostShorted } from "@/lib/api/short-positions";

import {
  getInsiderTrades,
  getBigInsiderTrades,
  getCompanyTradesCountBuy,
  getCompanyTradesCountSell,
  getInsiderTradesStats,
} from "@/lib/api/insider-trades";

export const dynamic = 'force-dynamic';

export const metadata = {
  title: "Insideraffärer",
  description: "Se de senaste insidertransaktionerna på Stockholmsbörsen. Realtidsdata om köp och sälj av bolagsledningar — direkt från Finansinspektionen.",
  alternates: { canonical: "/" },
};

// The list shows this many; the latest 100 feed the "today" summary in the hero.
const LIST_SIZE = 15;
const SUMMARY_SIZE = 100;

export default async function TradesPage() {
  const [recent, bigTrades, tradesCountBuy, tradesCountSell, stats, mostShorted] = await Promise.all([
    getInsiderTrades(1, SUMMARY_SIZE),
    getBigInsiderTrades(),
    getCompanyTradesCountBuy("top=5"),
    getCompanyTradesCountSell("top=5"),
    getInsiderTradesStats(),
    getMostShorted("highest", 5),
  ]);

  const hasShorts = !!mostShorted && mostShorted.items.length > 0;
  // On small screens the overview is a swipeable row, so it doesn't push the trades far down.
  const card = "w-[86%] shrink-0 snap-start sm:w-[calc(50%-0.5rem)] lg:w-auto";

  return (
    <Page className="min-h-screen">
      <Hero />

      <div className="mx-auto max-w-380 px-4 pt-6 sm:px-8">
        <div
          role="region"
          aria-label="Översikt"
          tabIndex={0}
          className={`no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:overflow-visible lg:px-0 ${
            hasShorts ? "lg:grid-cols-3" : "lg:grid-cols-2"
          }`}
        >
          <TodayPanel stats={stats} recent={recent} className={card} />
          <TradesCount buys={tradesCountBuy} sells={tradesCountSell} className={card} />
          {/* Hidden if the shorts API is unavailable */}
          {hasShorts && <MostShortedCard items={mostShorted.items} className={card} />}
        </div>
      </div>

      <div className="mx-auto grid max-w-380 grid-cols-1 gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section id="affarer" aria-label="Senaste insideraffärer" className="min-w-0">
          <TradesList trades={recent.slice(0, LIST_SIZE)} enablePagination />
        </section>
        <aside aria-label="Största affärerna">
          <BigTradesList trades={bigTrades} />
        </aside>
      </div>
    </Page>
  );
}
