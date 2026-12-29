import Link from "next/link";
import { cleanCompanyName } from "@/lib/utils";
import type { ShortListItem } from "@/lib/types/ShortPosition";
import { formatChange, formatPercent, type Tone } from "@/lib/shorts-format";
import { stockHref } from "@/lib/stock-url";
import PanelHeader from "@/components/PanelHeader";

// Rising shorts are bad (sell colour), falling are good (buy colour).
const changeTone: Record<Tone, string> = {
  up: "text-sell",
  down: "text-buy",
  flat: "text-faint",
};

export default function MostShortedCard({ items, className = "" }: { items: ShortListItem[]; className?: string }) {
  return (
    <div className={`panel overflow-hidden ${className}`}>
      <PanelHeader
        title="Mest blankade"
        note="Andel av aktierna, ändring 30 dagar"
        link={{ href: "/blankning", label: "Visa alla" }}
      />
      <ol>
        {items.map((item, i) => {
          const href = stockHref(item.symbol);
          const c = formatChange(item.change);
          const cls = "flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0 sm:px-5";
          const inner = (
            <>
              <span className="w-4 shrink-0 font-mono text-[13px] text-faint">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-ink" title={item.issuerName}>
                {cleanCompanyName(item.issuerName)}
              </span>
              <span className="shrink-0 text-right">
                <span className="block font-mono text-[14px] font-medium text-ink">
                  {formatPercent(item.positionPercent)}
                </span>
                <span className={`block font-mono text-[12px] ${changeTone[c.tone]}`}>{c.text}</span>
              </span>
            </>
          );
          return (
            <li key={item.lei}>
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
