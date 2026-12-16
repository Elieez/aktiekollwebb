import Link from "next/link";
import { InsiderTrade } from "@/lib/types/InsiderTrade";
import { formatMoney, formatTradeTime, tradeKind } from "@/lib/utils";
import PanelHeader from "@/components/PanelHeader";

interface TopTradesProps {
  trades: InsiderTrade[];
}

const stockHref = (symbol?: string | null) =>
  symbol && symbol !== "UNRESOLVED" ? `/stocks/${symbol.replace(/\.ST$/i, "")}.ST` : undefined;

export default function BigTradesList({ trades }: TopTradesProps) {
  return (
    <div className="panel overflow-hidden">
      <PanelHeader title="Största affärerna" note="Topp 10 efter värde" />
      <ol>
        {trades.map((trade, index) => {
          const kind = tradeKind(trade.transactionType);
          const tone = kind === "buy" ? "text-buy" : kind === "sell" ? "text-sell" : "text-info";
          const href = stockHref(trade.symbol);
          const inner = (
            <>
              <span className="w-5 shrink-0 font-mono text-[13px] text-faint">{index + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-medium leading-snug text-ink" title={trade.companyName}>
                  {trade.companyName}
                </div>
                <div className="truncate text-[13px] text-faint">{trade.insiderName}</div>
              </div>
              <div className="shrink-0 text-right">
                <div className={`font-mono text-[14px] font-semibold ${tone}`}>
                  {formatMoney(trade.price * trade.shares, trade.currency)}
                </div>
                <div suppressHydrationWarning className="text-[12px] text-faint">
                  {trade.transactionType}, {formatTradeTime(trade.publishingDate).toLowerCase()}
                </div>
              </div>
            </>
          );
          const cls = "flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0 sm:px-5";
          return (
            <li key={index}>
              {href ? (
                <Link href={href} className={`${cls} transition-colors hover:bg-bg3`}>
                  {inner}
                </Link>
              ) : (
                <div className={cls}>{inner}</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
