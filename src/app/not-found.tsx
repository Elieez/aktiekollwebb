import Link from "next/link";

export default function NotFound() {
    return (
        <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
            <p className="mb-3 font-mono text-[14px] font-medium text-faint">Fel 404</p>
            <h1 className="mb-3 font-display text-3xl font-bold text-ink">Sidan hittades inte</h1>
            <p className="mb-8 max-w-sm text-[15px] text-muted">
                Adressen finns inte, eller så har sidan flyttats. Letar du efter ett bolag? Sök på namn
                eller ticker i rutan högst upp.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
                <Link
                    href="/"
                    className="rounded-lg bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-ink transition-opacity hover:opacity-90"
                >
                    Till senaste insideraffärerna
                </Link>
                <Link
                    href="/blankning"
                    className="rounded-lg border border-border-soft px-5 py-2.5 text-[15px] font-medium text-ink transition-colors hover:bg-bg3"
                >
                    Mest blankade aktier
                </Link>
            </div>
        </main>
    );
}
