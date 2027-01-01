"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import QuoteButton from "./QuoteButton";

export interface BrandDirectoryItem {
  id: string;
  name: string;
  slug: string;
  group: string;
  categories: string[];
  description: string;
  aliases: string[];
  filterHref: string;
}

export interface PaginatedBrandDirectoryResponse {
  items: BrandDirectoryItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

interface BrandsDirectoryProps {
  initialData: PaginatedBrandDirectoryResponse;
}

const PAGE_SIZE = 12;

function getBrandMonogram(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "WP";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function buildPageWindow(
  current: number,
  total: number
): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

async function fetchBrandsPage(
  params: { q: string; page: number; curatedOnly: boolean },
  signal?: AbortSignal
): Promise<PaginatedBrandDirectoryResponse> {
  const qs = new URLSearchParams();
  const normalizedQ = params.q.trim().toLowerCase();
  if (normalizedQ) qs.set("q", normalizedQ);
  if (params.curatedOnly) qs.set("curated", "1");
  qs.set("page", String(params.page));
  qs.set("pageSize", String(PAGE_SIZE));

  const res = await fetch(`/api/brands?${qs.toString()}`, { signal });
  if (!res.ok) throw new Error("Failed to load brands");
  const json = (await res.json()) as {
    items: Array<{
      id: string;
      name: string;
      slug: string;
      group?: string;
      categories?: string[];
      description?: string;
      aliases?: string[];
    }>;
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };

  return {
    page: json.page,
    pageSize: json.pageSize,
    totalItems: json.totalItems,
    totalPages: json.totalPages,
    items: json.items.map((b) => ({
      id: b.id,
      name: b.name,
      slug: b.slug,
      group: b.group || "Other Brands",
      categories: Array.isArray(b.categories) ? b.categories : [],
      description:
        b.description ||
        `${b.name} spare parts referenced for B2B quotation sourcing.`,
      aliases: Array.isArray(b.aliases) ? b.aliases : [],
      filterHref: `/products?brand=${encodeURIComponent(b.slug || b.name.toLowerCase())}`,
    })),
  };
}

export default function BrandsDirectory({ initialData }: BrandsDirectoryProps) {
  const [localInput, setLocalInput] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [curatedOnly, setCuratedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [jumpInput, setJumpInput] = useState("");

  // Debounce search (450ms, min 2 chars unless cleared, case-normalized)
  useEffect(() => {
    const trimmed = localInput.trim();
    const normalized = trimmed.toLowerCase();
    if (trimmed.length === 1) return;

    const t = setTimeout(() => {
      if (normalized !== activeQuery) {
        setActiveQuery(normalized);
        setPage(1);
      }
    }, 450);
    return () => clearTimeout(t);
  }, [localInput, activeQuery]);

  const { data, isFetching, isError } = useQuery({
    queryKey: ["directory-brands", activeQuery, page, curatedOnly],
    queryFn: ({ signal }) =>
      fetchBrandsPage({ q: activeQuery, page, curatedOnly }, signal),
    initialData:
      page === 1 && activeQuery === "" && !curatedOnly
        ? initialData
        : undefined,
    staleTime: 60_000,
    gcTime: 300_000,
    placeholderData: (prev) => prev,
  });

  const pageItems = data?.items || [];
  const totalItems = data?.totalItems ?? 0;
  const totalPages = data?.totalPages || 1;
  const currentPage = data?.page || 1;
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageWindow = buildPageWindow(currentPage, totalPages);
  const needsMoreChars = localInput.trim().length === 1;

  function goToPage(nextPage: number) {
    const target = Math.min(totalPages, Math.max(1, nextPage));
    if (target === currentPage) return;
    setPage(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleJumpSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number.parseInt(jumpInput, 10);
    if (!Number.isFinite(parsed)) return;
    goToPage(parsed);
    setJumpInput("");
  }

  function handleReset() {
    setLocalInput("");
    setActiveQuery("");
    setCuratedOnly(false);
    setPage(1);
  }

  return (
    <div className="space-y-6">
      {/* Search bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={localInput}
              onChange={(e) => setLocalInput(e.target.value)}
              placeholder="Search brands by name (e.g. Siemens, Honeywell, GE, ABB)..."
              className="w-full rounded-xl border border-slate-200 bg-[#f6f7f9] py-2.5 pr-9 pl-10 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 sm:text-sm"
              aria-label="Search brands"
            />
            {localInput && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Clear brand search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setCuratedOnly((prev) => !prev);
              setPage(1);
            }}
            aria-pressed={curatedOnly}
            className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-colors ${
              curatedOnly
                ? "border-navy-deep bg-navy-deep text-white"
                : "border-slate-200 bg-[#f6f7f9] text-slate-700 hover:border-slate-300 hover:bg-white"
            }`}
          >
            {curatedOnly ? "Core brands only" : "Filter: Core brands"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={!localInput && !activeQuery && !curatedOnly}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-navy-deep disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {needsMoreChars && (
          <p className="mt-2.5 text-xs text-slate-500">
            Type at least 2 characters to search brands.
          </p>
        )}
      </div>

      {/* Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <p className="font-mono tabular-nums">
          {isFetching
            ? "Updating brands..."
            : pageItems.length > 0
              ? `Showing ${(start + 1).toLocaleString()}–${Math.min(start + pageItems.length, totalItems).toLocaleString()} of ${totalItems.toLocaleString()} brands · Page ${currentPage.toLocaleString()} of ${totalPages.toLocaleString()}`
              : "No matching brands found."}
        </p>
      </div>

      {/* Error */}
      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Unable to load brands right now. Please try again.
        </div>
      )}

      {/* Brand Cards Grid */}
      {pageItems.length > 0 ? (
        <div
          className={`grid gap-5 transition-opacity duration-150 sm:grid-cols-2 lg:grid-cols-3 ${
            isFetching ? "pointer-events-none opacity-60" : "opacity-100"
          }`}
          aria-busy={isFetching}
        >
          {pageItems.map((brand) => (
            <article
              key={brand.id}
              className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-[border-color,box-shadow] duration-200 hover:border-slate-300 hover:shadow-card"
            >
              {/* Watermark monogram in top-right corner */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 right-3 select-none font-display text-6xl leading-none font-bold tracking-tighter text-slate-100 transition-colors duration-200 group-hover:text-sky-100"
              >
                {getBrandMonogram(brand.name)}
              </span>

              {/* Main content area */}
              <div className="relative flex flex-1 flex-col p-6">
                <p className="text-[11px] font-medium text-slate-500">
                  {brand.group}
                </p>

                <h2 className="mt-1.5 font-display text-xl leading-snug font-semibold tracking-tight text-navy-deep transition-colors group-hover:text-primary">
                  {brand.name}
                </h2>

                <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                  {brand.description}
                </p>

                {brand.categories.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {brand.categories.slice(0, 3).map((category) => (
                      <span
                        key={category}
                        className="rounded-md bg-[#f4f5f7] px-2 py-0.5 text-[11px] font-medium text-slate-600"
                      >
                        {category}
                      </span>
                    ))}
                    {brand.categories.length > 3 && (
                      <span className="rounded-md bg-[#f4f5f7] px-2 py-0.5 font-mono text-[10px] font-medium text-slate-500">
                        +{brand.categories.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Split hairline footer bar */}
              <div className="grid grid-cols-2 divide-x divide-slate-200 border-t border-slate-200 bg-[#f7f8fa]">
                <Link
                  href={brand.filterHref}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-medium text-navy-deep transition-colors hover:bg-navy-deep hover:text-white"
                >
                  Filter parts
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
                <QuoteButton
                  subject={`RFQ: ${brand.name} Spare Parts`}
                  productName={brand.name}
                  className="inline-flex items-center justify-center px-4 py-3 text-xs font-medium text-navy-deep transition-colors hover:bg-primary hover:text-white"
                >
                  Request quote
                </QuoteButton>
              </div>
            </article>
          ))}
        </div>
      ) : isFetching ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="flex h-56 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
              <div className="mt-3 h-5 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="mt-4 h-3 w-full animate-pulse rounded bg-slate-100" />
              <div className="mt-2 h-3 w-4/5 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-base font-semibold text-navy-deep">
            No matching brand references found
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing your search or send the brand name directly to{" "}
            <span className="font-medium text-primary">sales@wirepump.com</span>.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 rounded-lg bg-navy-deep px-4 py-2 text-xs font-medium text-white hover:bg-primary"
          >
            Reset search
          </button>
        </div>
      )}

      {/* Scalable Server-Side Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Brands pagination"
          className="flex flex-col items-center gap-3 pt-4 sm:flex-row sm:justify-between"
        >
          <p className="font-mono text-xs text-slate-500 tabular-nums">
            Page {currentPage.toLocaleString()} of {totalPages.toLocaleString()}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => goToPage(1)}
              aria-label="First page"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:text-navy-deep disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronsLeft className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => goToPage(currentPage - 1)}
              aria-label="Previous page"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-navy-deep disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Prev</span>
            </button>

            {pageWindow.map((entry, idx) =>
              entry === "ellipsis" ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1.5 text-xs text-slate-400"
                >
                  …
                </span>
              ) : (
                <button
                  key={entry}
                  type="button"
                  onClick={() => goToPage(entry)}
                  aria-current={entry === currentPage ? "page" : undefined}
                  className={`inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg px-2.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                    entry === currentPage
                      ? "bg-navy-deep text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-navy-deep"
                  }`}
                >
                  {entry.toLocaleString()}
                </button>
              )
            )}

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => goToPage(currentPage + 1)}
              aria-label="Next page"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-navy-deep disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => goToPage(totalPages)}
              aria-label="Last page"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:text-navy-deep disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronsRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          {totalPages > 7 && (
            <form
              onSubmit={handleJumpSubmit}
              className="flex items-center gap-1.5"
            >
              <label
                htmlFor="brands-page-jump"
                className="text-xs text-slate-500"
              >
                Go to
              </label>
              <input
                id="brands-page-jump"
                type="number"
                min={1}
                max={totalPages}
                value={jumpInput}
                onChange={(e) => setJumpInput(e.target.value)}
                placeholder="Page"
                className="h-9 w-20 rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-base text-navy-deep outline-none tabular-nums focus:border-primary/50 focus:ring-2 focus:ring-primary/15 sm:text-xs"
              />
              <button
                type="submit"
                className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-navy-deep"
              >
                Go
              </button>
            </form>
          )}
        </nav>
      )}
    </div>
  );
}
