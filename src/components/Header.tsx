"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Moon, Search, X } from "lucide-react";
import { AuthStatus, EmailVerificationBanner } from "./Auth";
import CompanySearch from "@/components/SearchBar";
import MainNav from "@/components/MainNav";
import { useTheme } from "@/components/ThemeProvider";
import Wordmark from "@/components/Wordmark";

const iconBtn =
  "flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-bg3 hover:text-ink cursor-pointer";

export default function Header() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  // The mobile search row belongs to the page it was opened on, so it closes
  // by itself after navigating to a result.
  const [searchOpenOn, setSearchOpenOn] = useState<string | null>(null);
  const searchOpen = searchOpenOn === pathname;

  if (pathname.startsWith("/auth")) return null;

  return (
    <>
      <EmailVerificationBanner />
      <header className="sticky top-0 z-50 border-b border-border bg-bg/85 backdrop-blur-md backdrop-saturate-150">
        <div className="mx-auto flex h-14 max-w-380 items-center gap-2 px-4 sm:h-16 sm:px-8 lg:gap-6">
          <Link href="/" aria-label="AktieKoll, till startsidan" className="shrink-0 rounded-md">
            <Wordmark className="text-[19px]" />
          </Link>

          {/* Desktop menu */}
          <div className="hidden lg:block">
            <MainNav />
          </div>

          {/* Desktop search */}
          <div className="ml-auto hidden w-full max-w-sm md:block">
            <CompanySearch showShortcut />
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-0">
            <button
              onClick={() => setSearchOpenOn(searchOpen ? null : pathname)}
              aria-label={searchOpen ? "Stäng sök" : "Sök bolag"}
              aria-expanded={searchOpen}
              className={`${iconBtn} md:hidden`}
            >
              {searchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
            </button>
            <button
              onClick={toggle}
              aria-label={theme === "dark" ? "Byt till ljust läge" : "Byt till mörkt läge"}
              className={iconBtn}
            >
              {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
            <div className="ml-1">
              <AuthStatus />
            </div>
          </div>
        </div>

        {/* Small screens: search row (on demand) and menu tabs */}
        {searchOpen && (
          <div className="px-4 pb-3 md:hidden">
            <CompanySearch autoFocus />
          </div>
        )}
        <div className="lg:hidden">
          <MainNav layout="tabs" />
        </div>
      </header>
    </>
  );
}
