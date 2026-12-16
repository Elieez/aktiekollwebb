"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log to error tracking service here when available
    }, [error]);

    return (
        <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
            <h1 className="font-display text-3xl font-bold text-ink mb-3">Sidan kunde inte laddas</h1>
            <p className="text-[15px] text-muted max-w-sm mb-8">
                Datan gick inte att hämta just nu. Det brukar lösa sig om du försöker igen om en liten stund.
            </p>
            <div className="flex gap-3">
                <button
                    onClick={reset}
                    className="rounded-lg bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-ink hover:opacity-90 transition-opacity cursor-pointer"
                >
                    Försök igen
                </button>
                <Link
                    href="/"
                    className="rounded-lg border border-border-soft px-5 py-2.5 text-[15px] font-medium text-ink hover:bg-bg3 transition-colors"
                >
                    Till startsidan
                </Link>
            </div>
        </main>
    );
}
