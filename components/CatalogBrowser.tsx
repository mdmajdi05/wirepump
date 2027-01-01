"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  resetFilters,
  setBrandFilter,
  setCategoryFilter,
  setPage,
  setSearchQuery,
  type RootState,
} from "@/lib/store";
import type { PaginatedProductsResponse } from "@/lib/types";
import BrandPicker from "./BrandPicker";
import MissingPartRfqCard from "./MissingPartRfqCard";
import ProductCard from "./ProductCard";

interface CatalogBrowserProps {
  fixedCategory?: string;
  initialData: PaginatedProductsResponse;
}

async function fetchProducts(
  params: {
    q: string;
    category: string;
    brand: string;
    page: number;
    curatedOnly: boolean;
  },
  signal?: AbortSignal
): Promise<PaginatedProductsResponse> {
  const qs = new URLSearchParams();
  const normalizedQ = params.q.trim().toLowerCase();
  if (normalizedQ) qs.set("q", normalizedQ);
  if (params.category && params.category !== "all")
    qs.set("category", params.category);
  if (params.brand && params.brand !== "all") qs.set("brand", params.brand);
  if (params.curatedOnly) qs.set("curated", "1");
  qs.set("page", String(params.page));
  qs.set("pageSize", "12");
  // Facets are already loaded by SSR initialData; skip refetching them per page turn
  qs.set("includeFacets", "0");

  const res = await fetch(`/api/products?${qs.toString()}`, { signal });
  if (!res.ok) throw new Error("Failed to load catalog");
  return res.json();
}

function buildPageWindow(current: number, total: number): Array<number | "ellipsis"> {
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

export default function CatalogBrowser({
  fixedCategory,
  initialData,
}: CatalogBrowserProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const filters = useSelector((state: RootState) => state.catalogFilters);

  const urlQ = searchParams.get("q") || "";

  const [localInput, setLocalInput] = useState(
    urlQ || initialData.filters.q || ""
  );
  const [curatedOnly, setCuratedOnly] = useState(false);
  const [jumpInput, setJumpInput] = useState("");
  const [lastUrlQ, setLastUrlQ] = useState(urlQ);

  // Keep the search box in sync when the URL query changes (e.g. header search
  // or browser back/forward) without an extra state-syncing effect.
  if (urlQ !== lastUrlQ) {
    setLastUrlQ(urlQ);
    setLocalInput(urlQ);
  }

  // Sync URL query params into Redux on mount / navigation
  useEffect(() => {
    const urlCat = fixedCategory || searchParams.get("category") || "all";
    const urlBrand = searchParams.get("brand") || "all";
    const urlPage = Math.max(1, Number(searchParams.get("page") || "1"));

    dispatch(setSearchQuery(urlQ));
    dispatch(setCategoryFilter(urlCat));
    dispatch(setBrandFilter(urlBrand));
    dispatch(setPage(urlPage));
  }, [searchParams, urlQ, fixedCategory, dispatch]);

  const activeCategory = fixedCategory || filters.category || "all";

  // Debounce search input -> Redux (450ms, min 2 chars unless cleared, case-normalized)
  useEffect(() => {
    const trimmed = localInput.trim();
    const normalized = trimmed.toLowerCase();
    // Avoid firing slow broad searches for a single typed character
    if (trimmed.length === 1) return;

    const t = setTimeout(() => {
      if (normalized !== filters.q.trim().toLowerCase()) {
        dispatch(setSearchQuery(normalized));
      }
    }, 450);
    return () => clearTimeout(t);
  }, [localInput, filters.q, dispatch]);

  const { data, isFetching, isError } = useQuery({
    queryKey: [
      "catalog-products",
      filters.q.trim().toLowerCase(),
      activeCategory,
      filters.brand,
      filters.page,
      curatedOnly,
    ],
    queryFn: ({ signal }) =>
      fetchProducts(
        {
          q: filters.q,
          category: activeCategory,
          brand: filters.brand,
          page: filters.page,
          curatedOnly,
        },
        signal
      ),
    initialData:
      filters.page === 1 &&
      !filters.q &&
      !curatedOnly &&
      (fixedCategory
        ? activeCategory === fixedCategory
        : activeCategory === "all") &&
      filters.brand === "all"
        ? initialData
        : undefined,
    staleTime: 60_000,
    gcTime: 300_000,
    placeholderData: (prev) => prev,
  });

  function handleReset() {
    setLocalInput("");
    setCuratedOnly(false);
    dispatch(resetFilters());
    if (fixedCategory) {
      dispatch(setCategoryFilter(fixedCategory));
      router.replace(`/categories/${fixedCategory}`, { scroll: false });
    } else {
      router.replace("/products", { scroll: false });
    }
  }

  const items = data?.items || [];
  // Prefer SSR facets since client-side fetches omit them for speed
  const facets =
    data?.facets &&
    (data.facets.categories.length > 0 || data.facets.brands.length > 0)
      ? data.facets
      : initialData.facets;
  const totalPages = data?.totalPages || 1;
  const currentPage = data?.page || 1;
  const searchTerm = filters.q.trim();
  const pageWindow = buildPageWindow(currentPage, totalPages);

  function goToPage(nextPage: number) {
    const target = Math.min(totalPages, Math.max(1, nextPage));
    if (target === currentPage) return;
    dispatch(setPage(target));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleJumpSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number.parseInt(jumpInput, 10);
    if (!Number.isFinite(parsed)) return;
    goToPage(parsed);
    setJumpInput("");
  }

  // Filter out synthetic `product:`/`industry:` entries that the live API does
  // not accept directly, so every dropdown option actually filters results.
  const selectableCategories = facets.categories.filter(
    (c) =>
      c.type !== "product" &&
      c.type !== "industry" &&
      !c.slug.startsWith("product:") &&
      !c.slug.startsWith("industry:")
  );

  // Resolve legacy raw category/brand aliases to the matching canonical facet.
  const normalizedCategory = activeCategory.toLowerCase();
  const categoryValue =
    activeCategory === "all" ||
    selectableCategories.some((c) => c.slug === activeCategory)
      ? activeCategory
      : (selectableCategories.find((c) =>
          c.aliases?.includes(normalizedCategory)
        )?.slug ?? activeCategory);
  const normalizedBrand = (filters.brand || "all").toLowerCase();
  const brandValue =
    normalizedBrand === "all" ||
    facets.brands.some((b) => b.slug === normalizedBrand)
      ? normalizedBrand
      : (facets.brands.find((b) => b.aliases?.includes(normalizedBrand))?.slug ??
        filters.brand);
  const hasFilters = Boolean(
    filters.q ||
      (!fixedCategory && activeCategory !== "all") ||
      filters.brand !== "all"
  );
  const activeCategoryLabel =
    !fixedCategory && categoryValue !== "all"
      ? selectableCategories.find((c) => c.slug === categoryValue)?.name ||
        categoryValue
      : "";
  const activeBrandLabel =
    brandValue !== "all"
      ? facets.brands.find((b) => b.slug === brandValue)?.name || brandValue
      : "";
  const needsMoreChars = localInput.trim().length === 1;

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-navy-deep">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-[#f6f7f9] text-slate-700">
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
            </span>
            <span>Search &amp; filter catalog</span>
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-sky-50 hover:text-navy-deep"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
              Reset filters
            </button>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-12 md:items-end">
          {/* Search Input */}
          <div className={fixedCategory ? "md:col-span-7" : "md:col-span-6"}>
            <label
              htmlFor="catalog-search-input"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Search
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                strokeWidth={1.75}
              />
              <input
                id="catalog-search-input"
                type="search"
                value={localInput}
                onChange={(e) => setLocalInput(e.target.value)}
                placeholder="Part number, NSN, CAGE, or keyword..."
                className="h-11 w-full rounded-lg border border-slate-200 bg-[#f6f7f9] pr-9 pl-10 text-base text-navy-deep outline-none transition placeholder:text-slate-400 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 sm:text-sm"
              />
              {localInput && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalInput("");
                    dispatch(setSearchQuery(""));
                  }}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter */}
          {!fixedCategory && (
            <div className="md:col-span-3">
              <label
                htmlFor="catalog-category-select"
                className="mb-1.5 block text-xs font-medium text-slate-600"
              >
                Category
              </label>
              <select
                id="catalog-category-select"
                value={categoryValue}
                onChange={(e) => dispatch(setCategoryFilter(e.target.value))}
                className="h-11 w-full rounded-lg border border-slate-200 bg-[#f6f7f9] px-3 text-base text-navy-deep outline-none transition focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 sm:text-sm"
              >
                <option value="all">All categories</option>
                {categoryValue !== "all" &&
                  !selectableCategories.some((c) => c.slug === categoryValue) && (
                    <option value={categoryValue}>{categoryValue}</option>
                  )}
                {selectableCategories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Brand Filter (Top brands + live search across all brands) */}
          <div className={fixedCategory ? "md:col-span-5" : "md:col-span-3"}>
            <span className="mb-1.5 block text-xs font-medium text-slate-600">
              Brand
            </span>
            <BrandPicker
              value={brandValue}
              initialBrands={facets.brands}
              onChange={(slug) => dispatch(setBrandFilter(slug))}
            />
          </div>
        </div>

        {/* Helpful inline hint for 1-char input */}
        {needsMoreChars && (
          <p className="mt-2.5 text-xs text-slate-500">
            Type at least 2 characters to search the catalog.
          </p>
        )}

        {/* Active Filter Chips */}
        {hasFilters && (
          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <span className="text-[11px] font-medium text-slate-400">
              Active filters:
            </span>
            {filters.q && (
              <button
                type="button"
                onClick={() => {
                  setLocalInput("");
                  dispatch(setSearchQuery(""));
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-sky-100"
              >
                Search: {filters.q}
                <X className="h-3 w-3" />
              </button>
            )}
            {activeCategoryLabel && (
              <button
                type="button"
                onClick={() => dispatch(setCategoryFilter("all"))}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                Category: {activeCategoryLabel}
                <X className="h-3 w-3" />
              </button>
            )}
            {activeBrandLabel && (
              <button
                type="button"
                onClick={() => dispatch(setBrandFilter("all"))}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                Brand: {activeBrandLabel}
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Status Row (intentionally no total product count shown!) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <p>
          {isFetching
            ? "Updating catalog view..."
            : items.length > 0
              ? `Showing page ${currentPage} of ${totalPages} · Quotation-only B2B listings`
              : searchTerm
                ? `Part-number RFQ card prepared for “${searchTerm}” · Quotation-only B2B`
                : "No catalog listings match the current filter combination."}
        </p>
        <p className="inline-flex items-center gap-1.5 rounded-full bg-primary/[0.06] px-3 py-1 font-semibold text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Pricing &amp; availability confirmed by formal quote
        </p>
      </div>

      {/* Error State */}
      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Unable to load catalog records right now. Please try again or email{" "}
          <span className="font-semibold">sales@wirepump.com</span>.
        </div>
      )}

      {/* Results Grid */}
      {items.length > 0 ? (
        <div
          className={`grid gap-4 transition-opacity duration-150 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
            isFetching ? "pointer-events-none opacity-60" : "opacity-100"
          }`}
          aria-busy={isFetching}
        >
          {items.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      ) : isFetching ? (
        <div
          aria-label="Loading catalog results"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="flex h-64 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="flex items-center justify-between border-b border-slate-200 bg-[#f6f7f9] p-4">
                <div className="h-11 w-11 animate-pulse rounded-lg bg-slate-200" />
                <div className="space-y-2">
                  <div className="ml-auto h-4 w-20 animate-pulse rounded bg-slate-200" />
                  <div className="ml-auto h-3 w-16 animate-pulse rounded bg-slate-200" />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
                <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                  <div className="h-9 animate-pulse rounded-lg bg-slate-200" />
                  <div className="h-9 animate-pulse rounded-lg bg-slate-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : !isError && searchTerm ? (
        <MissingPartRfqCard searchTerm={searchTerm} />
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-14 text-center shadow-soft">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface text-primary">
            <Search className="h-5 w-5" />
          </div>
          <p className="mt-4 text-base font-semibold text-navy">
            No catalog listings match this filter combination
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Try clearing filters or send your part number directly to{" "}
            <span className="font-medium text-primary">sales@wirepump.com</span>{" "}
            for sourcing assistance.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-5 rounded-lg bg-navy px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary"
          >
            Reset Catalog Filters
          </button>
        </div>
      )}

      {/* Scalable Pagination (supports thousands/millions of pages) */}
      {totalPages > 1 && (
        <nav
          aria-label="Catalog pagination"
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
                htmlFor="catalog-page-jump"
                className="text-xs text-slate-500"
              >
                Go to
              </label>
              <input
                id="catalog-page-jump"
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
