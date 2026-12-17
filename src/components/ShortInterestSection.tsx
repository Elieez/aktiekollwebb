import PanelHeader from "@/components/PanelHeader";
import ShortChart from "@/components/ShortChart";
import type { ShortCompany } from "@/lib/types/ShortPosition";
import { formatChange, formatPercent, formatSince } from "@/lib/shorts-format";

const toneClass = { up: "text-sell", down: "text-buy", flat: "text-muted" } as const;

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm" }).format(d);
}

export default function ShortInterestSection({ data }: { data: ShortCompany | null }) {
  if (!data) return null;

  const change = formatChange(data.change);
  const since = formatSince(data.changeSince);
  const percentText =
    data.positionPercent === 0
      ? `${formatPercent(0)} (under rapporteringsgränsen)`
      : formatPercent(data.positionPercent);

  return (
    <section className="panel overflow-hidden" aria-labelledby="blankning">
      <PanelHeader
        id="blankning"
        title="Blankning"
        note="Andel av aktierna som är utlånade och sålda, enligt Finansinspektionen"
        link={{ href: "/blankning", label: "Mest blankade" }}
      />
      <div className="space-y-5 px-4 py-5 sm:px-5">
        <div>
          <p className="font-mono text-[28px] font-medium leading-tight text-ink">{percentText}</p>
          <p className={`mt-0.5 font-mono text-[14px] font-medium ${toneClass[change.tone]}`}>
            {change.text}
            {change.text !== "–" && (
              <span className="font-normal text-muted"> procentenheter {since ?? "senaste 30 d"}</span>
            )}
          </p>
        </div>

        <ShortChart
          totalSeries={data.totalSeries}
          significantSeries={data.significantSeries}
        />

        {data.holders.length === 0 ? (
          <p className="text-[14px] text-muted">Ingen enskild innehavare har över 0,5 % just nu.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <caption className="pb-2 text-left text-[14px] font-semibold text-ink">Innehavare över 0,5 %</caption>
              <thead>
                <tr className="border-b border-border text-[13px] text-faint">
                  <th className="py-2 pr-3 font-medium">Innehavare</th>
                  <th className="whitespace-nowrap px-3 py-2 text-right font-medium">Position</th>
                  <th className="whitespace-nowrap py-2 pl-3 text-right font-medium">Datum</th>
                </tr>
              </thead>
              <tbody>
                {data.holders.map((h, i) => (
                  <tr key={`${h.holderName}|${h.positionDate}|${i}`} className="border-b border-border last:border-0">
                    <td className="py-2.5 pr-3 text-ink">{h.holderName}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-ink">
                      {formatPercent(h.positionPercent)}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pl-3 text-right font-mono text-muted">
                      {formatDate(h.positionDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
