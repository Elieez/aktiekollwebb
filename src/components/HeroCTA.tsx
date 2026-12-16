"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { useAuth } from "@/components/Auth";

const btnPrimary =
  "inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-5 text-[15px] font-semibold text-accent-ink transition-opacity hover:opacity-90";

const btnSecondary =
  "inline-flex h-11 items-center rounded-lg border border-border-soft px-5 text-[15px] font-medium text-ink transition-colors hover:bg-bg3";

export default function HeroCTA() {
  const { user, loading } = useAuth();

  if (loading) return <div className="h-11 w-56 animate-pulse rounded-lg bg-bg3" />;

  if (user) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/bevakningslista" className={btnPrimary}>
          <Bell className="h-4 w-4" aria-hidden />
          Min bevakningslista
        </Link>
        <Link href="/blankning" className={btnSecondary}>
          Mest blankade aktier
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/auth" className={btnPrimary}>
          Skapa gratis konto
        </Link>
        <Link href="/om" className={btnSecondary}>
          Så fungerar det
        </Link>
      </div>
      <p className="text-[14px] text-muted">
        Med ett konto bevakar du upp till 3 bolag och får en notis via e-post eller Discord vid nya affärer.
      </p>
    </div>
  );
}
