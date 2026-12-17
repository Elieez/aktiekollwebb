"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const is = (p: string, base: string) => p === base || p.startsWith(base + "/");

export const NAV_LINKS = [
  {
    href: "/",
    label: "Insideraffärer",
    short: "Affärer",
    match: (p: string) => p === "/" || is(p, "/trades") || is(p, "/stocks"),
  },
  { href: "/blankning", label: "Blankning", short: "Blankning", match: (p: string) => is(p, "/blankning") },
  { href: "/bevakningslista", label: "Bevakningslista", short: "Bevakning", match: (p: string) => is(p, "/bevakningslista") },
  { href: "/om", label: "Om AktieKoll", short: "Om", match: (p: string) => is(p, "/om") },
];

/**
 * Primary navigation. `layout="bar"` is the inline desktop menu,
 * `layout="tabs"` is the scrollable row under the header on small screens.
 */
export default function MainNav({ layout = "bar" }: { layout?: "bar" | "tabs" }) {
  const pathname = usePathname();
  const tabs = layout === "tabs";

  return (
    <nav
      aria-label="Huvudmeny"
      className={
        tabs
          ? "no-scrollbar -mb-px flex gap-1 overflow-x-auto px-3"
          : "flex items-center gap-1"
      }
    >
      {NAV_LINKS.map(({ href, label, short, match }) => {
        const active = match(pathname);
        const base = tabs
          ? "shrink-0 whitespace-nowrap border-b-2 px-2.5 pb-2.5 pt-1 text-[14px] font-medium transition-colors"
          : "whitespace-nowrap rounded-lg px-3 py-1.5 text-[14px] font-medium transition-colors";
        const state = tabs
          ? active
            ? "border-accent text-ink"
            : "border-transparent text-muted hover:text-ink"
          : active
            ? "bg-bg3 text-ink"
            : "text-muted hover:bg-bg3/60 hover:text-ink";
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`${base} ${state}`}
          >
            {tabs ? (
              <>
                <span className="sm:hidden">{short}</span>
                <span className="hidden sm:inline">{label}</span>
              </>
            ) : (
              label
            )}
          </Link>
        );
      })}
    </nav>
  );
}
