import { TradeStats } from "@/lib/types/TradeStats";
import { InsiderTrade } from "@/lib/types/InsiderTrade";
import PanelHeader from "@/components/PanelHeader";
import { formatCompactSek, stockholmDay, tradeClock, tradeDay, tradeKind, tradeValueSek } from "@/lib/utils";

interface Props {
  stats: TradeStats;
  /** The most recent trades, newest first (one page of up to 100). */
  recent: InsiderTrade[];
  className?: string;
}

const nf = new Intl.NumberFormat("sv-SE");

function summarise(recent: InsiderTrade[]) {
  if (recent.length === 0) return null;

  const today = stockholmDay(new Date());
  const latestDay = tradeDay(recent[0].publishingDate);
  const dayTrades = recent.filter((t) => tradeDay(t.publishingDate) === latestDay);

  let buys = 0, sells = 0, other = 0, buyValue = 0, sellValue = 0;
  for (const t of dayTrades) {
    const kind = tradeKind(t.transactionType);
    const v = tradeValueSek(t) ?? 0;
    if (kind === "buy") { buys++; buyValue += v; }
    else if (kind === "sell") { sells++; sellValue += v; }
    else other++;
  }

  const dayLabel = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(latestDay));

  return {
    isToday: latestDay === today,
    latestTime: tradeClock(recent[0].publishingDate),
    dayLabel: dayLabel.charAt(0).toUpperCase() + dayLabel.slice(1),
    total: dayTrades.length,
    // The page holds at most `recent.length` trades; if all are from one day there may be more.
    capped: dayTrades.length === recent.length,
    buys, sells, other, buyValue, sellValue,
  };
}

/** The latest trading day at a glance: how many trades, and buys against sells. */
export default function TodayPanel({ stats, recent, className = "" }: Props) {
  const day = summarise(recent);
  if (!day) return null;

  // The API counts the whole day; the page of recent trades may be cut off.
  const apiTotal = day.isToday ? stats.todayCount : undefined;
  const total = Math.max(apiTotal ?? 0, day.total);
  const totalIsMinimum = day.capped && apiTotal === undefined;

  const directional = day.buys + day.sells;
  const buyShare = directional > 0 ? day.buys / directional : 0.5;

  const yearFacts = [
    { label: "affärer", value: nf.format(stats.totalTransactions) },
    { label: "bolag", value: nf.format(stats.uniqueCompanies) },
    { label: "totalt värde", value: formatCompactSek(stats.totalValue) },
  ];

  return (
    <section className={`panel flex flex-col overflow-hidden ${className}`} aria-labelledby="idag">
      <PanelHeader
        id="idag"
        title={day.isToday ? "Idag" : "Senaste handelsdagen"}
        note={`${day.dayLabel}, senaste affären ${day.latestTime}`}
      />

      <div className="flex flex-1 flex-col px-4 py-4 sm:px-5">
        <p className="text-[14px] text-muted">
          <span className="font-mono text-[28px] font-medium leading-none text-ink">
            {nf.format(total)}{totalIsMinimum ? "+" : ""}
          </span>{" "}
          {total === 1 ? "affär rapporterad" : "affärer rapporterade"}
        </p>

        <div
          className="mt-5 flex h-1.5 overflow-hidden rounded-[1px] bg-sell"
          role="img"
          aria-label={`${day.buys} köp och ${day.sells} sälj`}
        >
          <div className="balance-fill h-full bg-buy" style={{ width: `${buyShare * 100}%` }} />
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-4">
          <div>
            <dt className="text-[14px] text-muted">
              <span className="font-mono text-[18px] font-medium text-ink">{nf.format(day.buys)}</span> köp
            </dt>
            <dd className="mt-0.5 font-mono text-[14px] text-buy">{formatCompactSek(day.buyValue)}</dd>
          </div>
          <div className="text-right">
            <dt className="text-[14px] text-muted">
              <span className="font-mono text-[18px] font-medium text-ink">{nf.format(day.sells)}</span> sälj
            </dt>
            <dd className="mt-0.5 font-mono text-[14px] text-sell">{formatCompactSek(day.sellValue)}</dd>
          </div>
        </dl>

        {(day.capped || day.other > 0) && (
          <p className="mt-3 text-[13px] text-faint">
            {day.capped && <>Köp och sälj gäller de {nf.format(day.total)} senaste. </>}
            {day.other > 0 && <>{day.other} tilldelningar och övriga.</>}
          </p>
        )}

        <div className="mt-auto pt-5">
          <div className="border-t border-border pt-4">
            <h3 className="text-[14px] font-medium text-ink">Hittills i år</h3>
            <dl className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-2">
              {yearFacts.map(({ label, value }) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-[13px] text-muted">{label}</dt>
                  <dd className="whitespace-nowrap font-mono text-[20px] font-medium leading-tight text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
