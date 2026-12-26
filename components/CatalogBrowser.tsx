"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  RotateCcw,
  Search,
  SlidersHorizontal,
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
import ProductCard from "./ProductCard";
import QuoteButton from "./QuoteButton";

interface CatalogBrowserProps {
  fixedCategory?: string;
  initialData: PaginatedProductsResponse;
}

async function fetchProducts(params: {
  q: string;
  category: string;
  brand: string;
  page: number;
}): Promise<PaginatedProductsResponse> {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.category && params.category !== "all")
    qs.set("category", params.category);
  if (params.brand && params.brand !== "all") qs.set("brand", params.brand);
  qs.set("page", String(params.page));
  qs.set("pageSize", "12");

  const res = await fetch(`/api/products?${qs.toString()}`);
  if (!res.ok) throw new Error("Failed to load catalog");
  return res.json();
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

  // Debounce search input -> Redux
  useEffect(() => {
    const t = setTimeout(() => {
      if (localInput !== filters.q) {
        dispatch(setSearchQuery(localInput));
      }
    }, 220);
    return () => clearTimeout(t);
  }, [localInput, filters.q, dispatch]);

  const { data, isFetching, isError } = useQuery({
    queryKey: [
      "catalog-products",
      filters.q,
      activeCategory,
      filters.brand,
      filters.page,
    ],
    queryFn: () =>
      fetchProducts({
        q: filters.q,
        category: activeCategory,
        brand: filters.brand,
        page: filters.page,
      }),
    initialData:
      filters.page === 1 &&
      !filters.q &&
      (fixedCategory
        ? activeCategory === fixedCategory
        : activeCategory === "all") &&
      filters.brand === "all"
        ? initialData
        : undefined,
    placeholderData: (prev) => prev,
  });

  function handleReset() {
    setLocalInput("");
    dispatch(resetFilters());
    if (fixedCategory) {
      dispatch(setCategoryFilter(fixedCategory));
      router.replace(`/categories/${fixedCategory}`, { scroll: false });
    } else {
      router.replace("/products", { scroll: false });
    }
  }

  const items = data?.items || [];
  const facets = data?.facets || initialData.facets;
  const totalPages = data?.totalPages || 1;
  const currentPage = data?.page || 1;
  const searchTerm = filters.q.trim();

  // Resolve legacy raw category/brand aliases to the matching canonical facet.
  const normalizedCategory = activeCategory.toLowerCase();
  const categoryValue =
    activeCategory === "all" ||
    facets.categories.some((c) => c.slug === activeCategory)
      ? activeCategory
      : (facets.categories.find((c) =>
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

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-border/80 bg-white p-4 shadow-soft sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-navy uppercase">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent/15 text-accent-strong">
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </span>
            <span>Search &amp; Filter Catalog</span>
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-primary transition hover:bg-primary/[0.06] hover:text-primary-hover"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Filters
            </button>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-12">
          {/* Search Input */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={localInput}
              onChange={(e) => setLocalInput(e.target.value)}
              placeholder="Search part number, NSN, CAGE, keyword..."
              className="w-full rounded-xl border border-border bg-surface/70 py-2.5 pr-3.5 pl-10 text-sm text-ink outline-none transition placeholder:text-muted/80 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/10"
              aria-label="Search spare parts"
            />
          </div>

          {/* Category Filter */}
          {!fixedCategory && (
            <div className="md:col-span-4">
              <select
                value={categoryValue}
                onChange={(e) => dispatch(setCategoryFilter(e.target.value))}
                aria-label="Filter by category"
                className="w-full rounded-xl border border-border bg-surface/70 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/10"
              >
                <option value="all">
                  All Categories ({facets.categories.length})
                </option>
                {facets.categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                    {c.type === "product"
                      ? " (Product category)"
                      : c.type === "industry"
                        ? " (Industry)"
                        : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Brand Filter */}
          <div className={fixedCategory ? "md:col-span-7" : "md:col-span-3"}>
            <select
              value={brandValue}
              onChange={(e) => dispatch(setBrandFilter(e.target.value))}
              aria-label="Filter by brand"
              className="w-full rounded-xl border border-border bg-surface/70 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/10"
            >
              <option value="all">
                All Brands ({facets.brands.length})
              </option>
              {facets.brands.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      ) : searchTerm ? (
        <div className="space-y-3">
          <p className="text-xs leading-relaxed text-muted">
            We prepared a part-number RFQ card for{" "}
            <span className="font-mono font-semibold text-navy">{searchTerm}</span>.
            Send it to our sourcing desk to confirm condition, documentation,
            availability, and lead time in writing.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <article
              data-rfq-fallback
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-accent/50 bg-white shadow-card"
            >
              <div className="flex items-start justify-between gap-3 border-b border-border/60 bg-gradient-to-br from-accent-soft via-white to-surface px-4 py-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-accent shadow-sm">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1 text-right">
                  <span className="inline-block max-w-full truncate rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold tracking-wider text-navy-deep uppercase">
                    RFQ Part Card
                  </span>
                  <p className="mt-1.5 truncate font-mono text-xs font-semibold text-primary">
                    Part Number Search
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <p className="text-[10px] font-semibold tracking-[0.12em] text-accent-strong uppercase">
                  Off-Catalog Sourcing Request
                </p>
                <h3 className="mt-1.5 font-mono text-base leading-snug font-bold break-all text-navy">
                  {searchTerm}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Send this part number to our sourcing desk. We will confirm
                  condition, documentation, availability, and lead time in a
                  formal written quotation.
                </p>
                <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-1 rounded-xl border border-border/60 bg-surface/70 px-3 py-2.5 text-[11px]">
                  <div>
                    <span className="block text-[10px] font-medium tracking-wide text-muted uppercase">
                      Part Number
                    </span>
                    <span className="mt-0.5 block truncate font-mono font-medium text-ink">
                      {searchTerm}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-medium tracking-wide text-muted uppercase">
                      Quote Status
                    </span>
                    <span className="mt-0.5 block truncate font-medium text-ink">
                      Quotation required
                    </span>
                  </div>
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <QuoteButton
                    partNumber={searchTerm}
                    productName={`RFQ for ${searchTerm}`}
                    subject={`Spare Part RFQ — ${searchTerm}`}
                    className="flex-1 rounded-lg bg-accent px-3 py-2.5 text-center text-xs font-bold text-navy-deep shadow-sm transition hover:bg-accent-hover hover:shadow-glow"
                  >
                    Request Quote
                  </QuoteButton>
                  <Link
                    href={`/request-a-quote?partNumber=${encodeURIComponent(searchTerm)}&productName=${encodeURIComponent(searchTerm)}`}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-border bg-white px-3 py-2.5 text-xs font-semibold text-navy transition hover:border-primary/40 hover:bg-primary/[0.04] hover:text-primary"
                  >
                    RFQ Form
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => dispatch(setPage(currentPage - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-white px-3.5 py-2 text-xs font-semibold text-navy shadow-soft transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <span className="rounded-lg bg-navy/[0.04] px-3.5 py-2 text-xs font-semibold text-ink">
            Page {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => dispatch(setPage(currentPage + 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-white px-3.5 py-2 text-xs font-semibold text-navy shadow-soft transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
