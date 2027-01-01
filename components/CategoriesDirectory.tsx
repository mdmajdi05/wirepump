"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Search } from "lucide-react";
import type { SiteCategory } from "@/lib/types";
import CategoryCard from "./CategoryCard";

interface CategoriesDirectoryProps {
  categories: SiteCategory[];
}

const PAGE_SIZE = 24;

export default function CategoriesDirectory({
  categories,
}: CategoriesDirectoryProps) {
  const [query, setQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [page, setPage] = useState(1);

  const groups = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of categories) {
      map.set(c.group, (map.get(c.group) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [categories]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter((c) => {
      if (selectedGroup !== "all" && c.group !== selectedGroup) return false;
      if (q) {
        const hay = `${c.name} ${c.group} ${c.maker || ""} ${c.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [categories, query, selectedGroup]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function handleGroupChange(group: string) {
    setSelectedGroup(group);
    setPage(1);
  }

  function handleQueryChange(val: string) {
    setQuery(val);
    setPage(1);
  }

  function handleReset() {
    setQuery("");
    setSelectedGroup("all");
    setPage(1);
  }

  const showGroupFilter = groups.length > 1;

  return (
    <div className="space-y-6">
      {/* Search + optional Group filter bar (group filter shown only when multiple groups exist) */}
      <div className="rounded-2xl border border-border/80 bg-white p-4 shadow-soft sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className={showGroupFilter ? "relative md:col-span-6" : "relative md:col-span-10"}>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search categories or applications (e.g. turbine, avionics, hydraulic)..."
              className="w-full rounded-xl border border-border bg-surface/60 py-2.5 pr-4 pl-10 text-base text-ink outline-none transition focus:border-primary focus:bg-white sm:text-sm"
              aria-label="Search categories"
            />
          </div>
          {showGroupFilter && (
            <div className="md:col-span-4">
              <select
                value={selectedGroup}
                onChange={(e) => handleGroupChange(e.target.value)}
                aria-label="Filter categories by group"
                className="w-full rounded-xl border border-border bg-surface/60 px-3.5 py-2.5 text-base text-ink outline-none transition focus:border-primary focus:bg-white sm:text-sm"
              >
                <option value="all">All Groups ({groups.length})</option>
                {groups.map(([group, count]) => (
                  <option key={group} value={group}>
                    {group} ({count})
                  </option>
                ))}
              </select>
            </div>
          )}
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

        {/* Group pills — only shown when multiple real groups exist */}
        {showGroupFilter && (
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
              All ({categories.length})
            </button>
            {groups.map(([group, count]) => (
              <button
                key={group}
                type="button"
                onClick={() => handleGroupChange(group)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  selectedGroup === group
                    ? "bg-navy text-white"
                    : "border border-border bg-surface text-ink hover:border-primary/40 hover:text-primary"
                }`}
              >
                {group} ({count})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <p>
          Showing <span className="font-semibold text-navy">{pageItems.length}</span>{" "}
          of <span className="font-semibold text-navy">{filtered.length}</span>{" "}
          categories · Page {currentPage} of {totalPages}
        </p>
        {selectedGroup !== "all" && (
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">
            {selectedGroup}
          </span>
        )}
      </div>

      {/* Grid */}
      {pageItems.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pageItems.map((cat) => (
            <CategoryCard key={cat.slug} category={cat} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-white px-6 py-12 text-center">
          <p className="text-base font-semibold text-navy">
            No matching categories found
          </p>
          <p className="mt-1 text-sm text-muted">
            Try clearing your search or selecting another group.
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
