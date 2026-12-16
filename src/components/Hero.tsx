import { TradeStats } from "@/lib/types/TradeStats";
import { InsiderTrade } from "@/lib/types/InsiderTrade";
import HeroCTA from "@/components/HeroCTA";
import { formatCompactSek, stockholmDay, tradeKind, tradeValueSek } from "@/lib/utils";

interface HeroProps {
  stats: TradeStats;
  /** The most recent trades, newest first (one page of up to 100). */
  recent: InsiderTrade[];
}

const nf = new Intl.NumberFormat("sv-SE");

function summarise(recent: InsiderTrade[]) {
  if (recent.length === 0) return null;

  const today = stockholmDay(new Date());
  const latestDay = stockholmDay(recent[0].publishingDate);
  const dayTrades = recent.filter((t) => stockholmDay(t.publishingDate) === latestDay);

  let buys = 0, sells = 0, other = 0, buyValue = 0, sellValue = 0;
  for (const t of dayTrades) {
    const kind = tradeKind(t.transactionType);
    const v = tradeValueSek(t) ?? 0;
    if (kind === "buy") { buys++; buyValue += v; }
    else if (kind === "sell") { sells++; sellValue += v; }
    else other++;
  }

  const dayLabel = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Stockholm",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(recent[0].publishingDate));

  return {
    isToday: latestDay === today,
    dayLabel,
    // The page holds at most `recent.length` trades; if all are from one day there may be more.
    total: dayTrades.length,
    capped: dayTrades.length === recent.length,
    buys, sells, other, buyValue, sellValue,
  };
}

export default function Hero({ stats, recent }: HeroProps) {
  const day = summarise(recent);
  const directional = day ? day.buys + day.sells : 0;
  const buyShare = day && directional > 0 ? day.buys / directional : 0.5;

  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-380 gap-8 px-4 pb-8 pt-8 sm:px-8 sm:pt-12 lg:grid-cols-[1fr_minmax(0,520px)] lg:items-end lg:gap-16 lg:pb-12">
        <div>
          <h1
            className="max-w-[14ch] font-display text-[clamp(32px,4.4vw,54px)] font-bold leading-[1.04] tracking-[-0.03em] text-ink"
            style={{ textWrap: "balance" } as React.CSSProperties}
          >
            Se vad insiders köper och säljer.
          </h1>
          <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-muted sm:text-[17px]">
            Varje affär som VD:ar, styrelseledamöter och andra insynspersoner på Stockholmsbörsen
            anmäler till Finansinspektionen, samlad och uppdaterad varje dag.
          </p>
          <div className="mt-7">
            <HeroCTA />
          </div>
        </div>

        {day && (
          <div className="panel p-5 sm:p-6" aria-labelledby="dagens-balans">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="dagens-balans" className="text-[15px] font-semibold text-ink first-letter:uppercase">
                {day.isToday ? "Idag" : day.dayLabel}
              </h2>
              <p className="text-[13px] text-faint">
                {day.isToday ? day.dayLabel : "Senaste handelsdagen"}
              </p>
            </div>

            <p className="mt-3 font-mono text-[40px] font-bold leading-none tracking-[-0.02em] text-ink">
              {nf.format(day.total)}{day.capped ? "+" : ""}
              <span className="ml-2 align-middle font-display text-[15px] font-medium tracking-normal text-muted">
                {day.total === 1 ? "rapporterad affär" : "rapporterade affärer"}
              </span>
            </p>

            {/* Buy/sell balance */}
            <div
              className="mt-5 flex h-3 overflow-hidden rounded-full bg-sell"
              role="img"
              aria-label={`${day.buys} köp och ${day.sells} sälj`}
            >
              <div
                className="balance-fill h-full rounded-r-none bg-buy"
                style={{ width: `${buyShare * 100}%` }}
              />
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-4">
              <div>
                <dt className="flex items-center gap-1.5 text-[14px] text-muted">
                  <span className="h-2 w-2 rounded-full bg-buy" aria-hidden />
                  Köp
                </dt>
                <dd className="mt-0.5 font-mono text-[20px] font-semibold text-ink">
                  {nf.format(day.buys)}
                  <span className="ml-2 text-[14px] font-medium text-buy">{formatCompactSek(day.buyValue)}</span>
                </dd>
              </div>
              <div className="text-right">
                <dt className="flex items-center justify-end gap-1.5 text-[14px] text-muted">
                  Sälj
                  <span className="h-2 w-2 rounded-full bg-sell" aria-hidden />
                </dt>
                <dd className="mt-0.5 font-mono text-[20px] font-semibold text-ink">
                  <span className="mr-2 text-[14px] font-medium text-sell">{formatCompactSek(day.sellValue)}</span>
                  {nf.format(day.sells)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 border-t border-border pt-4 text-[13px] text-muted">
              {day.other > 0 && (
                <span>{day.other} tilldelningar och övriga</span>
              )}
              <span>
                I år: <span className="font-mono text-ink">{nf.format(stats.totalTransactions)}</span> affärer i{" "}
                <span className="font-mono text-ink">{nf.format(stats.uniqueCompanies)}</span> bolag
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
