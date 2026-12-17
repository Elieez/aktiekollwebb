"use client";

import { useState } from "react";
import Link from "next/link";
import { CompanyTradeCount } from "@/lib/types/CompanyTradeCount";
import PanelHeader from "@/components/PanelHeader";

interface Props {
  buys: CompanyTradeCount[];
  sells: CompanyTradeCount[];
  className?: string;
}

const stockHref = (symbol?: string | null) =>
  symbol && symbol !== "UNRESOLVED" ? `/stocks/${symbol.replace(/\.ST$/i, "")}.ST` : undefined;

/** "Denna månad": the companies with most insider buys or sells, one list at a time. */
export default function TradesCount({ buys, sells, className = "" }: Props) {
  const [view, setView] = useState<"buy" | "sell">("buy");
  const companies = view === "buy" ? buys : sells;
  const bar = view === "buy" ? "bg-buy" : "bg-sell";
  const max = Math.max(...companies.map((c) => c.transactionCount), 1);

  const tab = (v: "buy" | "sell", label: string) => (
    <button
      type="button"
      aria-pressed={view === v}
      onClick={() => setView(v)}
      className={`rounded-sm px-2.5 py-1 text-[13px] font-medium transition-colors cursor-pointer ${
        view === v ? "bg-bg2 text-ink shadow-sm" : "text-muted hover:text-ink"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className={`panel overflow-hidden ${className}`}>
      <PanelHeader title="Denna månad" note="Flest insideraffärer per bolag">
        <div role="group" aria-label="Visa köp eller sälj" className="flex shrink-0 rounded bg-bg3 p-0.5">
          {tab("buy", "Köpta")}
          {tab("sell", "Sålda")}
        </div>
      </PanelHeader>

      {companies.length === 0 ? (
        <p className="px-5 py-6 text-[14px] text-muted">Inga affärer den här månaden än.</p>
      ) : (
        <ol>
          {companies.map((company, i) => {
            const href = stockHref(company.symbol);
            const inner = (
              <>
                <span className="w-4 shrink-0 font-mono text-[13px] text-faint">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-[14px] font-medium text-ink" title={company.companyName}>
                      {company.companyName}
                    </span>
                    <span className="shrink-0 font-mono text-[13px] text-muted">
                      {company.transactionCount} st
                    </span>
                  </div>
                  <div className="mt-1.5 h-[3px] bg-bg3">
                    <div className={`h-full ${bar}`} style={{ width: `${(company.transactionCount / max) * 100}%` }} />
                  </div>
                </div>
              </>
            );
            const cls = "flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0 sm:px-5";
            return (
              <li key={`${view}-${i}`}>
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
      )}
    </div>
  );
}
