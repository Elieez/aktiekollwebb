import Link from "next/link";
import Wordmark from "@/components/Wordmark";

const groups = [
  {
    title: "Data",
    links: [
      { href: "/", label: "Insideraffärer" },
      { href: "/aktier", label: "Alla aktier A–Ö" },
      { href: "/blankning", label: "Mest blankade aktier" },
    ],
  },
  {
    title: "Ditt konto",
    links: [
      { href: "/bevakningslista", label: "Bevakningslista" },
      { href: "/installningar", label: "Inställningar" },
    ],
  },
  {
    title: "Om tjänsten",
    links: [
      { href: "/om", label: "Om AktieKoll" },
      { href: "/anvandarvillkor", label: "Användarvillkor" },
      { href: "/integritetspolicy", label: "Integritetspolicy" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-12 border-t border-border bg-bg2">
      <div className="mx-auto grid max-w-380 gap-10 px-4 py-10 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Wordmark className="text-[18px]" />
          <p className="mt-3 text-[14px] leading-relaxed text-muted">
            Insynshandel och blankning på Stockholmsbörsen, hämtat från Finansinspektionens
            offentliga register varje dag.
          </p>
        </div>

        {groups.map((g) => (
          <div key={g.title}>
            <h2 className="text-[14px] font-semibold text-ink">{g.title}</h2>
            <ul className="mt-3 space-y-2">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[14px] text-muted transition-colors hover:text-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-380 flex-col gap-1 px-4 py-4 text-[13px] text-faint sm:flex-row sm:justify-between sm:px-8">
          <p>© {year} AktieKoll</p>
          <p>Informationen är inte investeringsrådgivning.</p>
        </div>
      </div>
    </footer>
  );
}
