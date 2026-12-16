import Page from "@/components/Page";
import TradesCount from "@/components/TradesCount";
import TradesList from "@/components/TradesList";
import BigTradesList from "@/components/BigTradesList";
import Hero from "@/components/Hero";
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
    getCompanyTradesCountBuy(),
    getCompanyTradesCountSell(),
    getInsiderTradesStats(),
    getMostShorted("highest", 5),
  ]);

  return (
    <Page className="min-h-screen">
      <Hero stats={stats} recent={recent} />

      <div className="mx-auto grid max-w-380 grid-cols-1 gap-6 px-4 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <section id="affarer" aria-label="Senaste insideraffärer">
          <TradesList trades={recent.slice(0, LIST_SIZE)} enablePagination />
        </section>

        <aside className="flex flex-col gap-6" aria-label="Topplistor">
          <BigTradesList trades={bigTrades} />
          <TradesCount buys={tradesCountBuy} sells={tradesCountSell} />
          {/* Hidden if the shorts API is unavailable */}
          {mostShorted && mostShorted.items.length > 0 && <MostShortedCard items={mostShorted.items} />}
        </aside>
      </div>
    </Page>
  );
}
