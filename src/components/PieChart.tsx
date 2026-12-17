interface PieChartProps {
  data: number[];
  title?: string;
}

/** Share of insider buys vs sells for one company over the last 12 months. */
export default function PieChart({ data, title = 'Affärer senaste 12 mån' }: PieChartProps) {
  const [buy, sell] = data;
  const total = buy + sell;

  if (total === 0) return null;

  const buyPct = Math.round((buy / total) * 100);
  const sellPct = 100 - buyPct;
  const buyDeg = (buy / total) * 360;

  const conicStyle = {
    background: `conic-gradient(var(--color-buy) 0deg ${buyDeg}deg, var(--color-sell) ${buyDeg}deg 360deg)`,
  } as React.CSSProperties;

  const rows = [
    { label: 'Köp', value: buy, pct: buyPct, dot: 'bg-buy' },
    { label: 'Sälj', value: sell, pct: sellPct, dot: 'bg-sell' },
  ];

  return (
    <figure className="flex w-full flex-col items-center gap-4 px-5">
      <figcaption className="text-[14px] font-medium text-muted">{title}</figcaption>

      <div
        className="relative h-40 w-40"
        role="img"
        aria-label={`${buy} köp och ${sell} sälj, totalt ${total} affärer`}
      >
        <div className="h-full w-full rounded-full" style={conicStyle} />
        <div className="absolute inset-4 flex flex-col items-center justify-center rounded-full bg-bg2">
          <span className="font-mono text-[26px] font-medium leading-none text-ink">{total}</span>
          <span className="mt-1 text-[13px] text-muted">affärer</span>
        </div>
      </div>

      <dl className="w-full divide-y divide-border text-[14px]">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between py-2">
            <dt className="flex items-center gap-2 text-muted">
              <span className={`h-2 w-2 rounded-full ${r.dot}`} aria-hidden />
              {r.label}
            </dt>
            <dd className="font-mono text-ink">
              {r.value}
              <span className="ml-2 inline-block w-10 text-right text-faint">{r.pct} %</span>
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
