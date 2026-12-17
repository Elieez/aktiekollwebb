import { TradeStats } from "@/lib/types/TradeStats";
import { InsiderTrade } from "@/lib/types/InsiderTrade";
import PanelHeader from "@/components/PanelHeader";
import { formatCompactSek, stockholmDay, tradeKind, tradeValueSek } from "@/lib/utils";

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

  return (
    <section className={`panel flex flex-col overflow-hidden ${className}`} aria-labelledby="idag">
      <PanelHeader
        id="idag"
        title={day.isToday ? "Idag" : "Senaste handelsdagen"}
        note={day.dayLabel}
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

        <dl className="mt-3 grid grid-cols-2 gap-4 text-[14px]">
          <div>
            <dt className="text-muted">Köp</dt>
            <dd className="mt-0.5 font-mono text-ink">
              <span className="text-[18px] font-medium">{nf.format(day.buys)}</span>
              <span className="ml-2 text-[13px] text-buy">{formatCompactSek(day.buyValue)}</span>
            </dd>
          </div>
          <div className="text-right">
            <dt className="text-muted">Sälj</dt>
            <dd className="mt-0.5 font-mono text-ink">
              <span className="mr-2 text-[13px] text-sell">{formatCompactSek(day.sellValue)}</span>
              <span className="text-[18px] font-medium">{nf.format(day.sells)}</span>
            </dd>
          </div>
        </dl>

        <p className="mt-auto pt-5 text-[13px] text-faint">
          {day.capped && <>Köp och sälj gäller de {nf.format(day.total)} senaste. </>}
          {day.other > 0 && <>{day.other} tilldelningar och övriga. </>}
          I år {nf.format(stats.totalTransactions)} affärer i {nf.format(stats.uniqueCompanies)} bolag.
        </p>
      </div>
    </section>
  );
}
