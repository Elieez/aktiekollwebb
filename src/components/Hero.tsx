import HeroCTA from "@/components/HeroCTA";

/** A short introduction above the data: what the site is, in one line, and the next step. */
export default function Hero() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto flex max-w-380 flex-col gap-5 px-4 py-6 sm:px-8 sm:py-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="headline text-[clamp(26px,2.6vw,34px)] text-ink">
            Insynshandel på Stockholmsbörsen
          </h1>
          <p className="mt-2 max-w-[64ch] text-[15px] leading-relaxed text-muted">
            Köp och försäljningar som bolagens ledning och styrelse anmäler till Finansinspektionen,
            samlade och uppdaterade varje dag.
          </p>
        </div>
        <HeroCTA />
      </div>
    </section>
  );
}
