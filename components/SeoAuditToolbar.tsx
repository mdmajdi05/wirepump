"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronsDownUp,
  ChevronsUpDown,
  Download,
  Filter,
  RotateCcw,
  Search,
} from "lucide-react";
import type { SeoPageFamily, SeoPageOption } from "@/lib/seo-audit-types";

const FAMILY_LABELS: Record<SeoPageFamily, string> = {
  core: "Core static pages",
  category: "Category pages",
  industry: "Industry pages",
  blog: "Blog / guide pages",
  product: "Product detail pages",
};

const FAMILY_ORDER: SeoPageFamily[] = [
  "core",
  "category",
  "industry",
  "blog",
  "product",
];

export default function SeoAuditToolbar({ pages }: { pages: SeoPageOption[] }) {
  const [search, setSearch] = useState("");
  const [family, setFamily] = useState<"all" | SeoPageFamily>("all");
  const [selectedPath, setSelectedPath] = useState("");

  const groupedPages = useMemo(
    () =>
      FAMILY_ORDER.map((key) => ({
        key,
        label: FAMILY_LABELS[key],
        pages: pages.filter((page) => page.family === key),
      })).filter((group) => group.pages.length > 0),
    [pages]
  );

  const filteredPages = useMemo(() => {
    const term = search.trim().toLowerCase();
    return pages.filter((page) => {
      if (family !== "all" && page.family !== family) return false;
      if (selectedPath && page.path !== selectedPath) return false;
      if (term && !`${page.path} ${page.label}`.toLowerCase().includes(term)) {
        return false;
      }
      return true;
    });
  }, [pages, search, family, selectedPath]);

  const filterActive =
    search.trim().length > 0 || family !== "all" || selectedPath.length > 0;

  useEffect(() => {
    const term = search.trim().toLowerCase();
    const active = term.length > 0 || family !== "all" || selectedPath.length > 0;

    document
      .querySelectorAll<HTMLElement>("[data-seo-page-item]")
      .forEach((item) => {
        const itemFamily = item.dataset.pageFamily || "";
        const itemPath = item.dataset.pagePath || "";
        const itemLabel = item.dataset.pageLabel || "";
        const itemH1 = item.dataset.pageH1 || "";
        const matchesFamily = family === "all" || itemFamily === family;
        const matchesPath = !selectedPath || itemPath === selectedPath;
        const matchesSearch =
          !term ||
          `${itemPath} ${itemLabel} ${itemH1}`.toLowerCase().includes(term);
        const matches = matchesFamily && matchesPath && matchesSearch;

        item.hidden = !matches;

        if (matches && active) {
          const wrapper = item.closest("details");
          if (wrapper && wrapper !== item) wrapper.open = true;
        }
        if (matches && selectedPath && item instanceof HTMLDetailsElement) {
          item.open = true;
        }
      });

    document
      .querySelectorAll<HTMLElement>("[data-seo-page-section]")
      .forEach((section) => {
        const visible = section.querySelectorAll(
          "[data-seo-page-item]:not([hidden])"
        ).length;
        section.hidden = visible === 0;
      });

    if (selectedPath) {
      const target = Array.from(
        document.querySelectorAll<HTMLElement>("[data-seo-page-item]")
      ).find((item) => item.dataset.pagePath === selectedPath && !item.hidden);
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [search, family, selectedPath]);

  function setAll(open: boolean) {
    document
      .querySelectorAll<HTMLDetailsElement>("details[data-seo-collapsible]")
      .forEach((item) => {
        item.open = open;
      });
  }

  function resetFilters() {
    setSearch("");
    setFamily("all");
    setSelectedPath("");
  }

  const exportParams = new URLSearchParams();
  if (family !== "all") exportParams.set("family", family);
  if (selectedPath) exportParams.set("path", selectedPath);
  if (search.trim()) exportParams.set("q", search.trim());
  const exportQuery = exportParams.toString();
  const exportHref = `/seo-details/export${exportQuery ? `?${exportQuery}` : ""}`;

  return (
    <div
      data-seo-toolbar
      className="overflow-hidden rounded-2xl border border-border/80 bg-white shadow-soft"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-gradient-to-r from-surface via-white to-surface/60 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-accent shadow-sm">
            <Filter className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-accent-strong uppercase">
              Page Filter &amp; Export
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              {filterActive
                ? `${filteredPages.length} of ${pages.length} page audits match the current filter.`
                : "All page audits are visible. Filter by family, search, or jump to a specific page."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            id="seo-export-csv"
            href={exportHref}
            download="wirepump-seo-audit.csv"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-soft transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
          <button
            type="button"
            id="seo-expand-all"
            onClick={() => setAll(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-3.5 py-2 text-xs font-bold text-white shadow-soft transition hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ChevronsUpDown className="h-3.5 w-3.5 text-accent" />
            Expand All Pages
          </button>
          <button
            type="button"
            id="seo-collapse-all"
            onClick={() => setAll(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-bold text-navy transition hover:border-primary/40 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ChevronsDownUp className="h-3.5 w-3.5 text-primary" />
            Collapse All Pages
          </button>
        </div>
      </div>

      <div className="grid gap-3 px-5 py-4 sm:px-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)_minmax(0,1.2fr)_auto]">
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold tracking-[0.14em] text-muted uppercase">
            Search pages
          </span>
          <span className="relative block">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="seo-page-filter"
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setSelectedPath("");
              }}
              placeholder="Path, page label, or part number..."
              className="h-10 w-full rounded-xl border border-border bg-surface/60 pr-3 pl-9 text-xs font-medium text-navy outline-none transition placeholder:text-muted/80 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15"
            />
          </span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold tracking-[0.14em] text-muted uppercase">
            Page family
          </span>
          <select
            id="seo-family-filter"
            value={family}
            onChange={(event) => {
              setFamily(event.target.value as "all" | SeoPageFamily);
              setSelectedPath("");
            }}
            className="h-10 w-full rounded-xl border border-border bg-surface/60 px-3 text-xs font-semibold text-navy outline-none transition focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15"
          >
            <option value="all">All page types</option>
            {FAMILY_ORDER.map((key) => (
              <option key={key} value={key}>
                {FAMILY_LABELS[key]}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold tracking-[0.14em] text-muted uppercase">
            Jump to a page
          </span>
          <select
            id="seo-page-select"
            value={selectedPath}
            onChange={(event) => {
              const value = event.target.value;
              setSelectedPath(value);
              setFamily("all");
              setSearch("");
            }}
            className="h-10 w-full rounded-xl border border-border bg-surface/60 px-3 text-xs font-semibold text-navy outline-none transition focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15"
          >
            <option value="">All pages</option>
            {groupedPages.map((group) => (
              <optgroup key={group.key} label={group.label}>
                {group.pages.map((page) => (
                  <option key={page.path} value={page.path}>
                    {page.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>

        <div className="flex items-end">
          <button
            type="button"
            id="seo-reset-filter"
            onClick={resetFilters}
            disabled={!filterActive}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-white px-3.5 text-xs font-bold text-navy transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-45 lg:w-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
