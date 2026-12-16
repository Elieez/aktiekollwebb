import Link from "next/link";

interface Props {
  title: string;
  /** One short line under the title saying what the numbers cover. */
  note?: string;
  /** Optional link on the right, e.g. to the full list. */
  link?: { href: string; label: string };
  /** Anything else for the right side (a toggle, a count). */
  children?: React.ReactNode;
  id?: string;
  as?: "h1" | "h2" | "h3";
}

/** Title row for a panel. Same look on every page so sections read alike. */
export default function PanelHeader({ title, note, link, children, id, as: H = "h2" }: Props) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border px-4 py-3.5 sm:px-5">
      <div className="min-w-0">
        <H id={id} className="text-[16px] font-semibold leading-tight text-ink">
          {title}
        </H>
        {note && <p className="mt-0.5 text-[13px] text-faint">{note}</p>}
      </div>
      {children}
      {link && (
        <Link
          href={link.href}
          className="shrink-0 rounded text-[14px] font-medium text-accent hover:underline hover:underline-offset-4"
        >
          {link.label}
        </Link>
      )}
    </div>
  );
}
