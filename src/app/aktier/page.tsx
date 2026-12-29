import Link from "next/link";
import Page from "@/components/Page";
import { getStockIndexOrEmptyInBuild } from "@/lib/api/stock-index";
import { groupByLetter } from "@/lib/stock-index";
import { displayTicker, stockPath } from "@/lib/stock-url";
import { cleanCompanyName } from "@/lib/utils";

export const revalidate = 3600;

export const metadata = {
  title: "Alla aktier med insiderhandel A–Ö",
  description:
    "Hitta insiderhandel, kursgraf och blankning för varje bolag på Stockholmsbörsen med rapporterade insideraffärer. Lista från A till Ö.",
  alternates: { canonical: "/aktier" },
};

export default async function StocksIndexPage() {
  const groups = groupByLetter(await getStockIndexOrEmptyInBuild());

  return (
    <Page className="min-h-screen">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-8">
        <header>
          <h1 className="headline text-[clamp(28px,3.2vw,40px)] text-ink">Alla aktier A–Ö</h1>
          <p className="mt-2 max-w-[60ch] text-[16px] text-muted">
            Bolag med rapporterade insideraffärer eller blankning. Välj ett bolag för att se affärerna, kursen och
            blankningen.
          </p>
        </header>

        {groups.length === 0 ? (
          <p className="panel px-5 py-8 text-center text-[14px] text-muted">
            Listan gick inte att hämta just nu. Ladda om sidan om en stund.
          </p>
        ) : (
          <>
            <nav aria-label="Hoppa till bokstav" className="flex flex-wrap gap-1">
              {groups.map((g) => (
                <a
                  key={g.letter}
                  href={`#${g.letter}`}
                  className="flex h-9 min-w-9 items-center justify-center rounded-md bg-bg3 px-2 text-[14px] font-medium text-ink hover:text-accent"
                >
                  {g.letter}
                </a>
              ))}
            </nav>

            {groups.map((g) => (
              <section key={g.letter} aria-labelledby={g.letter}>
                <h2 id={g.letter} className="headline scroll-mt-32 border-b border-border pb-2 text-[22px] text-ink">
                  {g.letter}
                </h2>
                <ul className="mt-2 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                  {g.stocks.map((s) => (
                    <li key={s.code}>
                      {/* No prefetch: the page has hundreds of links and each one loads a quote. */}
                      <Link
                        href={stockPath(s.code)}
                        prefetch={false}
                        className="flex items-baseline justify-between gap-3 py-2 text-[14px] text-ink hover:underline hover:underline-offset-4"
                      >
                        <span className="min-w-0 truncate">{cleanCompanyName(s.name)}</span>
                        <span className="shrink-0 text-[13px] text-faint">{displayTicker(s.code)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </div>
    </Page>
  );
}
