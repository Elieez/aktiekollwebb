"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { InsiderTrade } from "@/lib/types/InsiderTrade";
import { formatMoney, formatMoneyCompact, formatTradeTime } from "@/lib/utils";
import PanelHeader from "@/components/PanelHeader";
import {
  getInsiderTrades,
  getInsiderTradesBySymbol,
} from "@/lib/actions/insider-trades";

interface TradesListProps {
  trades: InsiderTrade[];
  enablePagination?: boolean;
  symbol?: string;
  variant?: 'home' | 'stock';
  title?: string;
}

const badgeClass = (type: string) => {
  switch (type) {
    case 'Förvärv':     return 'bg-buy-dim text-buy';
    case 'Avyttring':   return 'bg-sell-dim text-sell';
    case 'Teckning':    return 'bg-info-dim text-info';
    case 'Tilldelning': return 'bg-accent-dim text-accent';
    default:            return 'bg-bg3 text-muted';
  }
};

const shortType = (type: string) => {
  switch (type) {
    case 'Förvärv':   return 'Köp';
    case 'Avyttring': return 'Sälj';
    default:          return type;
  }
};

const formatNumber = (num: number) => new Intl.NumberFormat('sv-SE').format(num);

const mapPosition = (position: string) =>
  position === 'Annan medlem i bolagets administrations-, lednings- eller kontrollorgan'
    ? 'Övrig i ledningen'
    : position;

const stockHref = (symbol?: string | null) =>
  symbol && symbol !== 'UNRESOLVED' ? `/stocks/${symbol.replace(/\.ST$/i, '')}.ST` : undefined;

const th = "px-3 py-2.5 text-[13px] font-medium text-faint sm:px-4";
const td = "px-3 py-3 sm:px-4";

export default function TradesList({
  trades,
  enablePagination = false,
  symbol,
  variant = 'home',
  title,
}: TradesListProps) {
  const router = useRouter();
  const pageSize = symbol ? 10 : 15;
  const [items, setItems] = useState(trades);
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [hasMore, setHasMore] = useState(trades.length >= pageSize);
  const [loadError, setLoadError] = useState(false);
  const isStock = variant === 'stock';

  const loadMore = () => {
    startTransition(async () => {
      const nextPage = page + 1;
      try {
        const more = symbol
          ? await getInsiderTradesBySymbol(symbol, (nextPage - 1) * pageSize, pageSize)
          : await getInsiderTrades(nextPage, pageSize);
        setItems(prev => [...prev, ...more]);
        setPage(nextPage);
        setLoadError(false);
        if (more.length < pageSize) setHasMore(false);
      } catch {
        setLoadError(true);
      }
    });
  };

  const heading = title || (isStock ? 'Insideraffärer' : 'Senaste insideraffärer');

  return (
    <div className="panel overflow-hidden">
      <PanelHeader
        title={heading}
        note={isStock ? 'Rapporterade till Finansinspektionen' : 'Nyast först, från Finansinspektionens insynsregister'}
      />

      {items.length === 0 ? (
        <p className="px-5 py-8 text-[14px] text-muted">
          {isStock ? 'Inga insideraffärer rapporterade för bolaget det senaste året.' : 'Inga affärer att visa just nu.'}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-border text-left">
                {!isStock && <th className={th}>Bolag</th>}
                <th className={`${th} ${isStock ? '' : 'hidden md:table-cell'}`}>Insider</th>
                <th className={`${th} hidden 2xl:table-cell`}>Roll</th>
                <th className={th}>Typ</th>
                {isStock && <th className={`${th} hidden text-right md:table-cell`}>Antal</th>}
                {isStock && <th className={`${th} hidden text-right md:table-cell`}>Pris</th>}
                <th className={`${th} text-right`}>Värde</th>
                <th className={`${th} hidden text-right sm:table-cell`}>Publicerad</th>
              </tr>
            </thead>
            <tbody>
              {items.map((t, idx) => {
                const href = stockHref(t.symbol);
                const when = formatTradeTime(t.publishingDate);
                return (
                  <tr
                    key={idx}
                    onClick={href && !isStock ? () => router.push(href) : undefined}
                    className={`border-b border-border last:border-b-0 ${href && !isStock ? 'cursor-pointer transition-colors hover:bg-bg3' : ''}`}
                  >
                    {!isStock && (
                      <td className={td}>
                        {href ? (
                          <Link
                            href={href}
                            onClick={(e) => e.stopPropagation()}
                            className="text-[14px] font-medium text-ink hover:underline hover:underline-offset-4"
                          >
                            {t.companyName}
                          </Link>
                        ) : (
                          <span className="text-[14px] font-medium text-ink">{t.companyName}</span>
                        )}
                        {/* Insider under the company on small screens */}
                        <div className="truncate text-[13px] text-faint md:hidden">{t.insiderName}</div>
                      </td>
                    )}

                    <td className={`${td} ${isStock ? '' : 'hidden md:table-cell'}`}>
                      <div className="text-[14px] text-ink/85">{t.insiderName}</div>
                      {/* Role moves under the name until the Roll column has room */}
                      <div className="max-w-60 truncate text-[12px] text-faint" title={t.position || undefined}>
                        <span className="2xl:hidden">
                          {mapPosition(t.position)}
                          {t.isCloselyAssociated && ', närstående'}
                        </span>
                        {t.isCloselyAssociated && <span className="hidden 2xl:inline">Närstående</span>}
                      </div>
                    </td>

                    <td className={`${td} hidden max-w-56 2xl:table-cell`}>
                      <div className="truncate text-[13px] text-faint" title={t.position || '-'}>
                        {mapPosition(t.position)}
                      </div>
                    </td>

                    <td className={td}>
                      <span className={`inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-[13px] font-medium ${badgeClass(t.transactionType)}`}>
                        <span className="sm:hidden">{shortType(t.transactionType)}</span>
                        <span className="hidden sm:inline">{t.transactionType}</span>
                      </span>
                    </td>

                    {isStock && (
                      <>
                        <td className={`${td} hidden text-right font-mono tnum text-[14px] text-ink md:table-cell`}>
                          {formatNumber(t.shares)}
                        </td>
                        <td className={`${td} hidden text-right font-mono text-[14px] text-ink md:table-cell`}>
                          {formatMoney(t.price, t.currency, true)}
                        </td>
                      </>
                    )}

                    <td className={`${td} text-right`}>
                      <div className="whitespace-nowrap font-mono text-[14px] font-medium text-ink">
                        <span className="sm:hidden">{formatMoneyCompact(t.shares * t.price, t.currency)}</span>
                        <span className="tnum hidden sm:inline">{formatMoney(t.shares * t.price, t.currency)}</span>
                      </div>
                      <div suppressHydrationWarning className="whitespace-nowrap font-mono text-[12px] text-faint sm:hidden">
                        {when}
                      </div>
                    </td>

                    <td suppressHydrationWarning className={`${td} hidden whitespace-nowrap text-right font-mono text-[13px] text-faint sm:table-cell`}>
                      {when}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {enablePagination && hasMore && (
        <div className="border-t border-border p-3">
          <button
            onClick={loadMore}
            disabled={isPending}
            className="h-10 w-full rounded-lg text-[14px] font-medium text-muted transition-colors hover:bg-bg3 hover:text-ink disabled:cursor-wait disabled:opacity-50 cursor-pointer"
          >
            {isPending ? 'Hämtar fler…' : `Visa ${pageSize} till`}
          </button>
          {loadError && (
            <p role="alert" className="mt-2 text-center text-[13px] text-sell">
              Det gick inte att hämta fler affärer. Försök igen.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
