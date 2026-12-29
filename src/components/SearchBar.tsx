"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { displayTicker, stockPath } from "@/lib/stock-url";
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
  // The query that `results` answers. While it differs from what is typed, a search is under way.
  const [answered, setAnswered] = useState("");
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState<number>(-1);

  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Enter was pressed before the results came: go to the best match once they do.
  const enterPending = useRef(false);
  const listId = showShortcut ? "company-search-listbox" : "company-search-listbox-sm";

  const typed = query.trim();
  const searchable = typed.length >= 2;
  const loading = searchable && answered !== typed;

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
    router.push(stockPath(symbol));
    enterPending.current = false;
    setQuery("");
    setResults([]);
    setAnswered("");
    setOpen(false);
    setHighlight(-1);
  }

  // Lets the search effect use the latest onSelect without restarting the search
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  });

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
    if (typed.length < 2) return;

    const ac = new AbortController();
    const t = setTimeout(async () => {
      let found: Result[] = [];
      let ok = true;
      try {
        const res = await fetch(`/api/search?query=${encodeURIComponent(typed)}`, { signal: ac.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        found = await res.json();
      } catch {
        ok = false;
      }
      if (ac.signal.aborted) return;

      if (enterPending.current && found.length) {
        onSelectRef.current(found[0].symbol);
        return;
      }
      enterPending.current = false;
      setResults(found);
      setFailed(!ok);
      setAnswered(typed);
      setHighlight(found.length ? 0 : -1);
    }, 200);

    return () => {
      ac.abort();
      clearTimeout(t);
    };
  }, [typed]);

  // The list scrolls, so keep the option chosen with the arrow keys in view
  useEffect(() => {
    if (open && highlight >= 0) {
      document.getElementById(`${listId}-option-${highlight}`)?.scrollIntoView({ block: "nearest" });
    }
  }, [open, highlight, listId]);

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
      if (loading) {
        enterPending.current = true;
      } else if (open && highlight >= 0 && results[highlight]) {
        onSelect(results[highlight].symbol);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  const showPanel = open && searchable;
  // Earlier results stay up while the next search runs, so the list doesn't flicker
  const showOptions = showPanel && results.length > 0;

  let message = "";
  if (loading) message = "Söker…";
  else if (failed) message = "Sökningen fungerar inte just nu. Försök igen om en stund.";
  else message = `Inget bolag matchar ”${typed}”. Prova bolagets namn eller ticker, till exempel VOLV B.`;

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
        onChange={(e) => {
          enterPending.current = false;
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Sök bolag eller ticker"
        aria-label="Sök bolag eller ticker"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showPanel}
        aria-controls={listId}
        aria-activedescendant={
          showOptions && highlight >= 0 ? `${listId}-option-${highlight}` : undefined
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

      {showPanel && !showOptions && (
        <p
          role="status"
          className="absolute z-50 mt-2 w-full rounded-xl border border-border-soft bg-bg2 px-4 py-4 text-[14px] text-muted shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
        >
          {message}
        </p>
      )}

      {showOptions && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Sökresultat"
          aria-busy={loading}
          className="dark-scrollbar absolute z-50 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-border-soft bg-bg2 py-1 shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
        >
          {results.map((r, i) => (
            <li
              key={r.symbol}
              id={`${listId}-option-${i}`}
              role="option"
              aria-selected={i === highlight}
              className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 transition-colors ${
                i === highlight ? "bg-bg3" : ""
              }`}
              onMouseMove={() => setHighlight(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onSelect(r.symbol)}
            >
              <span className="truncate text-[14px] font-medium text-ink">{cleanCompanyName(r.description)}</span>
              <span className="shrink-0 rounded-md bg-bg4 px-1.5 py-0.5 text-[12px] font-medium text-muted">
                {displayTicker(r.symbol)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
