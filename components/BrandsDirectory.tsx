"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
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

interface BrandGroupOption {
  group: string;
  brandCount: number;
}

interface BrandsDirectoryProps {
  brands: BrandDirectoryItem[];
  groups: BrandGroupOption[];
}

const PAGE_SIZE = 12;

export default function BrandsDirectory({
  brands,
  groups,
}: BrandsDirectoryProps) {
  const [query, setQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return brands.filter((brand) => {
      if (selectedGroup !== "all" && brand.group !== selectedGroup) {
        return false;
      }
      if (!q) return true;
      const hay = [
        brand.name,
        brand.group,
        brand.description,
        ...brand.aliases,
        ...brand.categories,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [brands, query, selectedGroup]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  function handleGroupChange(group: string) {
    setSelectedGroup(group);
    setPage(1);
  }

  function handleQueryChange(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleReset() {
    setQuery("");
    setSelectedGroup("all");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      {/* Search + group filter */}
      <div className="rounded-2xl border border-border/80 bg-white p-4 shadow-soft sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-7">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search brands, aliases, groups, or component categories..."
              className="w-full rounded-xl border border-border bg-surface/60 py-2.5 pr-4 pl-10 text-sm text-ink outline-none transition focus:border-primary focus:bg-white"
              aria-label="Search brands"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={selectedGroup}
              onChange={(e) => handleGroupChange(e.target.value)}
              aria-label="Filter brands by group"
              className="w-full rounded-xl border border-border bg-surface/60 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-white"
            >
              <option value="all">All Groups</option>
              {groups.map((g) => (
                <option key={g.group} value={g.group}>
                  {g.group}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={selectedGroup === "all" && !query}
              className="inline-flex h-full w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2.5 text-xs font-semibold text-navy transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Group pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleGroupChange("all")}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              selectedGroup === "all"
                ? "bg-navy text-white"
                : "border border-border bg-surface text-ink hover:border-primary/40 hover:text-primary"
            }`}
          >
            All Groups
          </button>
          {groups.map((g) => (
            <button
              key={g.group}
              type="button"
              onClick={() => handleGroupChange(g.group)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedGroup === g.group
                  ? "bg-navy text-white"
                  : "border border-border bg-surface text-ink hover:border-primary/40 hover:text-primary"
              }`}
            >
              {g.group}
            </button>
          ))}
        </div>
      </div>

      {/* Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <p>
          Page <span className="font-semibold text-navy">{currentPage}</span> of{" "}
          <span className="font-semibold text-navy">{totalPages}</span>
        </p>
        {selectedGroup !== "all" && (
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">
            {selectedGroup}
          </span>
        )}
      </div>

      {/* Grid */}
      {pageItems.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((brand) => (
            <div
              key={brand.id}
              className="flex flex-col rounded-2xl border border-border/80 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-full bg-primary/[0.08] px-2.5 py-1 text-[10px] font-bold tracking-wider text-primary uppercase">
                  {brand.group}
                </span>
              </div>
              <h2 className="mt-3 text-lg leading-snug font-bold text-navy">
                {brand.name}
              </h2>
              <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-muted">
                {brand.description}
              </p>
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {brand.categories.slice(0, 4).map((category) => (
                  <span
                    key={category}
                    className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-medium text-ink"
                  >
                    {category}
                  </span>
                ))}
                {brand.categories.length > 4 && (
                  <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-medium text-muted">
                    +{brand.categories.length - 4} more
                  </span>
                )}
              </div>
              <div className="mt-5 flex items-center gap-2 border-t border-border/60 pt-4">
                <Link
                  href={brand.filterHref}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-navy px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-primary"
                >
                  Filter Parts
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <QuoteButton
                  subject={`RFQ: ${brand.name} Spare Parts`}
                  productName={brand.name}
                  className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-navy transition hover:border-accent hover:text-accent"
                >
                  Quote
                </QuoteButton>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-white px-6 py-12 text-center shadow-soft">
          <p className="text-base font-semibold text-navy">
            No matching brand references found
          </p>
          <p className="mt-1 text-sm text-muted">
            Try clearing your search or selecting another brand group.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-white hover:bg-primary"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-semibold text-navy transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <span className="px-3 text-xs font-medium text-ink">
            Page {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-semibold text-navy transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
