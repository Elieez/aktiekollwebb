"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { cleanCompanyName } from "@/lib/utils";

type Result = { symbol: string; description: string };

interface Props {
  /** Show the "/" hint and let the "/" key focus this field (desktop header). */
  showShortcut?: boolean;
  autoFocus?: boolean;
}

export default function CompanySearch({ showShortcut = false, autoFocus = false }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [highlight, setHighlight] = useState<number>(-1);

  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = showShortcut ? "company-search-listbox" : "company-search-listbox-sm";

  // "/" jumps to search from anywhere on the page, unless the person is typing.
  useEffect(() => {
    if (!showShortcut) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      inputRef.current?.focus();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [showShortcut]);

  function onSelect(symbol: string) {
    const yahooSymbol = symbol.includes('.') ? symbol : `${symbol}.ST`;
    router.push(`/stocks/${yahooSymbol}`);
    setQuery("");
    setResults([]);
    setOpen(false);
    setHighlight(-1);
  }

  // Click outside to close
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Debounced search with abort
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setOpen(false);
      setLoading(false);
      return;
    }

    const ac = new AbortController();
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?query=${encodeURIComponent(query)}`,
          { signal: ac.signal }
        );
        const data: Result[] = await res.json();
        setResults(data);
        setOpen(true);
        setHighlight(data.length ? 0 : -1);
      } catch {
        /* ignore abort/network */
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      ac.abort();
      clearTimeout(t);
    };
  }, [query]);

  // Keyboard navigation
  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => (results.length ? (h + 1) % results.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) =>
        results.length ? (h - 1 + results.length) % results.length : -1
      );
    } else if (e.key === "Enter") {
      if (open && highlight >= 0 && results[highlight]) {
        onSelect(results[highlight].symbol);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  return (
    <div ref={wrapperRef} className="relative w-full">
      <Search
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
      />

      <input
        ref={inputRef}
        type="search"
        value={query}
        autoFocus={autoFocus}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => results.length && setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Sök bolag eller ticker"
        aria-label="Sök bolag eller ticker"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={
          open && highlight >= 0 ? `${listId}-option-${highlight}` : undefined
        }
        className="h-10 w-full rounded-lg border border-border bg-bg2 pl-9 pr-10 text-base text-ink outline-none transition-colors
        placeholder:text-faint hover:border-border-soft focus:border-accent/60 focus:bg-bg2 sm:text-[14px]
        [&::-webkit-search-cancel-button]:hidden"
      />

      {showShortcut && !query && (
        <kbd
          aria-hidden
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-border-soft px-1.5 text-[12px] leading-5 text-faint"
        >
          /
        </kbd>
      )}

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Sökresultat"
          className="dark-scrollbar absolute z-50 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-border-soft bg-bg2 py-1 shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
        >
          {loading && <li className="px-4 py-3 text-[14px] text-muted">Söker…</li>}

          {!loading && results.length === 0 && query.length >= 2 && (
            <li className="px-4 py-3 text-[14px] text-muted">
              Inget bolag matchar ”{query.trim()}”. Prova bolagets namn eller ticker, till exempel VOLV-B.
            </li>
          )}

          {!loading &&
            results.map((r, i) => (
              <li
                key={`${r.symbol}-${i}`}
                id={`${listId}-option-${i}`}
                role="option"
                aria-selected={i === highlight}
                className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 transition-colors ${
                  i === highlight ? "bg-bg3" : ""
                }`}
                onMouseEnter={() => setHighlight(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onSelect(r.symbol)}
              >
                <span className="truncate text-[14px] font-medium text-ink">{cleanCompanyName(r.description)}</span>
                <span className="shrink-0 rounded-md bg-bg4 px-1.5 py-0.5 text-[12px] font-medium text-muted">
                  {r.symbol}
                </span>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
