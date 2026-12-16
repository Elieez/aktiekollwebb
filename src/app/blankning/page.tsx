import Link from "next/link";
import Page from "@/components/Page";
import ShortList from "@/components/ShortList";
import ShortExplainer from "@/components/ShortExplainer";
import { getMostShorted } from "@/lib/api/short-positions";
import { formatUpdated } from "@/lib/shorts-format";
import type { ShortSort } from "@/lib/types/ShortPosition";

export const metadata = {
  title: "Mest blankade aktier",
  description:
    "Se vilka aktier på Stockholmsbörsen som är mest blankade, och hur blankningspositionerna förändrats de senaste 30 dagarna. Data från Finansinspektionen.",
  alternates: { canonical: "/blankning" },
};

const TABS: { sort: ShortSort; label: string }[] = [
  { sort: "highest", label: "Högst blankning" },
  { sort: "increase", label: "Störst ökning" },
  { sort: "decrease", label: "Störst minskning" },
];

function parseSort(v: string | undefined): ShortSort {
  return v === "increase" || v === "decrease" ? v : "highest";
}

const cardClass = "panel px-5 py-8 text-center text-[14px] text-muted";

export default async function BlankningPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>;
}) {
  const sort = parseSort((await searchParams).sort);
  const data = await getMostShorted(sort);
  const updated = formatUpdated(data?.updatedAt ?? null);

  return (
    <Page className="min-h-screen">
      <div className="mx-auto grid max-w-380 gap-8 px-4 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <header>
            <h1 className="font-display text-[clamp(28px,3.2vw,40px)] font-bold leading-tight tracking-[-0.02em] text-ink">
              Mest blankade aktier
            </h1>
            <p className="mt-2 max-w-[60ch] text-[16px] text-muted">
              Hur stor del av varje bolags aktier som är blankade, och hur det har ändrats den senaste månaden.
            </p>
            {updated && <p className="mt-1 text-[13px] text-faint">{updated}</p>}
          </header>

          <nav aria-label="Sortering" className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <div className="inline-flex rounded-lg bg-bg3 p-1">
              {TABS.map((t) => {
                const active = t.sort === sort;
                return (
                  <Link
                    key={t.sort}
                    href={`?sort=${t.sort}`}
                    scroll={false}
                    aria-current={active ? "page" : undefined}
                    className={
                      "whitespace-nowrap rounded-md px-3 py-1.5 text-[14px] font-medium transition-colors " +
                      (active ? "bg-bg2 text-ink shadow-sm" : "text-muted hover:text-ink")
                    }
                  >
                    {t.label}
                  </Link>
                );
              })}
            </div>
          </nav>

          {data === null ? (
            <div className={cardClass}>
              Blankningsdatan gick inte att hämta just nu. Ladda om sidan om en stund.
            </div>
          ) : data.items.length === 0 ? (
            <div className={cardClass}>
              {sort === "highest"
                ? "Inga positioner att visa just nu."
                : "Jämförelser visas när det finns minst två dagars data. Kom tillbaka i morgon."}
            </div>
          ) : (
            <ShortList items={data.items} />
          )}
        </div>

        <aside className="lg:pt-2">
          <ShortExplainer />
        </aside>
      </div>
    </Page>
  );
}
