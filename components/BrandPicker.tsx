"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export interface BrandOption {
  slug: string;
  name: string;
  aliases?: string[];
}

interface BrandPickerProps {
  value: string;
  initialBrands: BrandOption[];
  onChange: (slug: string) => void;
}

/**
 * Verified high-volume OEM brands returned by the live Catalog Admin API
 * (ordered by product count from live probe). Shown first in the picker so
 * buyers see the most useful brands immediately without loading 13k+ options.
 */
const VERIFIED_TOP_BRANDS: BrandOption[] = [
  { slug: "jaes", name: "JAES" },
  { slug: "siemens", name: "Siemens" },
  { slug: "hydac", name: "HYDAC" },
  { slug: "ge", name: "GE" },
  { slug: "abex-denison", name: "Abex Denison" },
  { slug: "denison", name: "Denison" },
  { slug: "signode", name: "Signode" },
  { slug: "cembre", name: "Cembre" },
  { slug: "abb", name: "ABB" },
  { slug: "honeywell", name: "Honeywell" },
];

function mergeTopBrands(initialBrands: BrandOption[]): BrandOption[] {
  const seen = new Set<string>();
  const merged: BrandOption[] = [];

  for (const b of [...VERIFIED_TOP_BRANDS, ...initialBrands]) {
    const key = b.slug.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push(b);
  }
  return merged;
}

export default function BrandPicker({
  value,
  initialBrands,
  onChange,
}: BrandPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [remoteResults, setRemoteResults] = useState<BrandOption[] | null>(null);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const topBrands = mergeTopBrands(initialBrands);

  const selectedLabel =
    value === "all"
      ? "All brands"
      : topBrands.find((b) => b.slug === value)?.name ||
        remoteResults?.find((b) => b.slug === value)?.name ||
        value;

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();

    function onPointerDown(e: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Live search across ALL external API brands when user types 2+ chars
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim().toLowerCase();
    if (trimmed.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/brands?q=${encodeURIComponent(trimmed)}&page=1&pageSize=20`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error("Brand search failed");
        const json = (await res.json()) as {
          items?: Array<{ slug: string; name: string }>;
        };
        const items = Array.isArray(json.items)
          ? json.items.map((b) => ({ slug: b.slug, name: b.name }))
          : [];
        setRemoteResults(items);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setRemoteResults(
          topBrands.filter((b) => b.name.toLowerCase().includes(trimmed))
        );
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, open]);

  const showRemote = query.trim().length >= 2 && remoteResults !== null;
  const displayedOptions = showRemote ? remoteResults : topBrands.slice(0, 20);

  function selectBrand(slug: string) {
    onChange(slug);
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-[#f6f7f9] px-3 text-left text-sm text-navy-deep outline-none transition hover:border-slate-300 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15"
      >
        <span className="truncate">
          {value === "all" ? (
            <span className="text-slate-600">All brands</span>
          ) : (
            <span className="font-medium text-navy-deep">{selectedLabel}</span>
          )}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          {value !== "all" && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear brand filter"
              onClick={(e) => {
                e.stopPropagation();
                onChange("all");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                  onChange("all");
                }
              }}
              className="rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select a brand"
          className="absolute right-0 left-0 z-30 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_18px_40px_-20px_rgba(15,23,42,0.28)]"
        >
          {/* Search input inside popover */}
          <div className="border-b border-slate-100 p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  const next = e.target.value;
                  setQuery(next);
                  if (next.trim().length < 2) {
                    setRemoteResults(null);
                    setLoading(false);
                  }
                }}
                placeholder="Search all brands..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-[#f6f7f9] pr-3 pl-8 text-base text-navy-deep outline-none placeholder:text-slate-400 focus:border-primary/50 focus:bg-white sm:text-xs"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto p-1.5">
            <button
              type="button"
              onClick={() => selectBrand("all")}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                value === "all"
                  ? "bg-sky-50 font-medium text-primary"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span>All brands</span>
              {value === "all" && <Check className="h-3.5 w-3.5" />}
            </button>

            <p className="px-2.5 pt-2 pb-1 text-[10px] font-medium text-slate-400">
              {showRemote ? "Search results" : "Top brands"}
            </p>

            {loading ? (
              <p className="px-2.5 py-3 text-center text-xs text-slate-400">
                Searching brands...
              </p>
            ) : displayedOptions.length > 0 ? (
              displayedOptions.map((b) => {
                const selected = value === b.slug;
                return (
                  <button
                    key={b.slug}
                    type="button"
                    onClick={() => selectBrand(b.slug)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      selected
                        ? "bg-sky-50 font-medium text-primary"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="truncate">{b.name}</span>
                    {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })
            ) : (
              <p className="px-2.5 py-3 text-center text-xs text-slate-400">
                No brands found
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
