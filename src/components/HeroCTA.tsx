"use client";

import Link from "next/link";
import { useAuth } from "@/components/Auth";

export default function HeroCTA() {
  const { user, loading } = useAuth();

  if (loading) return <div className="h-10 w-64 shrink-0 animate-pulse rounded bg-bg3" />;

  if (user) {
    return (
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <Link href="/bevakningslista" className="btn-primary">
          Min bevakningslista
        </Link>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 flex-col gap-2 lg:items-end">
      <div className="flex flex-wrap items-center gap-2">
        <Link href="/auth" className="btn-primary">
          Skapa gratis konto
        </Link>
        <Link href="/om" className="btn-secondary">
          Så fungerar det
        </Link>
      </div>
      <p className="text-[13px] text-faint">Bevaka upp till 3 bolag och få notis via e-post eller Discord.</p>
    </div>
  );
}
