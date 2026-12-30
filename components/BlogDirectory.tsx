"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import type { BlogPost } from "@/lib/types";

interface BlogDirectoryProps {
  posts: BlogPost[];
}

type SortKey = "newest" | "shortest" | "longest" | "alpha";

export default function BlogDirectory({ posts }: BlogDirectoryProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const post of posts) {
      map.set(post.category, (map.get(post.category) ?? 0) + 1);
    }
    return [
      { name: "All", count: posts.length },
      ...[...map.entries()].map(([name, count]) => ({ name, count })),
    ];
  }, [posts]);

  const sortedAll = useMemo(
    () => [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [posts]
  );

  const featured = sortedAll[0];

  const isFiltered = query.trim() !== "" || activeCategory !== "All" || sortBy !== "newest";

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = posts.filter((post) => {
      if (activeCategory !== "All" && post.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      const hay = `${post.title} ${post.excerpt} ${post.description} ${post.category} ${post.sections.map((s) => s.h2).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });

    const sorted = [...list];
    switch (sortBy) {
      case "shortest":
        sorted.sort((a, b) => a.readingMinutes - b.readingMinutes || b.publishedAt.localeCompare(a.publishedAt));
        break;
      case "longest":
        sorted.sort((a, b) => b.readingMinutes - a.readingMinutes || b.publishedAt.localeCompare(a.publishedAt));
        break;
      case "alpha":
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "newest":
      default:
        sorted.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
        break;
    }
    return sorted;
  }, [posts, query, activeCategory, sortBy]);

  const displayList = isFiltered
    ? filteredPosts
    : filteredPosts.filter((p) => p.slug !== featured?.slug);

  function resetAll() {
    setQuery("");
    setActiveCategory("All");
    setSortBy("newest");
  }

  return (
    <div className="space-y-8">
      {/* Featured Spotlight (shown when browsing default view) */}
      {!isFiltered && featured && (
        <article className="group overflow-hidden rounded-3xl border border-sky-200/80 bg-white shadow-[0_24px_60px_-34px_rgba(22,92,168,0.22)] transition duration-300 hover:border-primary/40 hover:shadow-card">
          <div className="grid lg:grid-cols-12">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#e7f3ff] via-[#f4f9ff] to-[#fff4e4] p-7 lg:col-span-5 lg:p-9">
              <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full border border-sky-200/80 bg-white/40" />
              <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-amber-200/40 blur-2xl" />
              <div className="relative flex h-full flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-white/90 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-amber-700 uppercase shadow-sm">
                    <Sparkles className="h-3 w-3" />
                    Featured Guide
                  </span>
                  <p className="mt-5 font-mono text-xs font-semibold text-primary">
                    {featured.category}
                  </p>
                  <h2 className="mt-2 font-display text-2xl leading-tight font-bold tracking-tight text-slate-900 lg:text-[1.7rem]">
                    <Link href={`/blog/${featured.slug}`} className="transition hover:text-primary">
                      {featured.title}
                    </Link>
                  </h2>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 ring-1 ring-sky-200/70">
                    <CalendarDays className="h-3.5 w-3.5 text-primary" />
                    {featured.publishedAt}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 ring-1 ring-amber-200/70">
                    <Clock className="h-3.5 w-3.5 text-amber-600" />
                    {featured.readingMinutes} min read
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-between p-7 lg:col-span-7 lg:p-9">
              <div>
                <p className="text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                  {featured.excerpt}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-500">
                  {featured.description}
                </p>
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {featured.sections.slice(0, 4).map((section, idx) => (
                    <div
                      key={section.h2}
                      className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs text-slate-700"
                    >
                      <span className="font-mono text-[10px] font-bold text-primary">
                        0{idx + 1}
                      </span>
                      <span className="leading-snug">{section.h2}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href={`/blog/${featured.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-hover"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Read Full Guide
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <span className="text-xs text-slate-400">
                  {featured.sections.length} structured sections
                </span>
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Interactive Search, Filter & Sort Toolbar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides, topics, or keywords..."
              aria-label="Search blog guides"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-4 pl-10 text-base text-navy-deep outline-none transition placeholder:text-slate-400 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort guides"
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-navy outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
            >
              <option value="newest">Sort: Newest</option>
              <option value="shortest">Sort: Shortest read</option>
              <option value="longest">Sort: Longest read</option>
              <option value="alpha">Sort: Title A–Z</option>
            </select>

            <div
              className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1"
              role="group"
              aria-label="View layout"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  viewMode === "grid"
                    ? "bg-white text-primary shadow-sm"
                    : "text-slate-500 hover:text-navy"
                }`}
                aria-pressed={viewMode === "grid"}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  viewMode === "list"
                    ? "bg-white text-primary shadow-sm"
                    : "text-slate-500 hover:text-navy"
                }`}
                aria-pressed={viewMode === "list"}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          {categories.map((cat) => {
            const active = activeCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setActiveCategory(cat.name)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-primary text-white shadow-sm"
                    : "border border-slate-200 bg-slate-50/70 text-slate-600 hover:border-primary/40 hover:bg-sky-50 hover:text-primary"
                }`}
              >
                {cat.name}
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-500"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}

          {isFiltered && (
            <button
              type="button"
              onClick={resetAll}
              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Header count */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="eyebrow text-accent-strong">
            {isFiltered ? "Filtered Results" : "All Articles"}
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-navy">
            {isFiltered ? `${filteredPosts.length} Matching Guides` : "Sourcing Guides & Technical Notes"}
          </h2>
        </div>
        <span className="text-xs font-medium text-muted">
          Showing {displayList.length} of {posts.length} guides
        </span>
      </div>

      {/* Articles Grid or List */}
      {displayList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-navy">
            No matching guides found
          </p>
          <p className="mt-1.5 text-sm text-muted">
            Try clearing your search or selecting a different topic filter.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white transition hover:bg-primary-hover"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Show All Guides
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-6 md:grid-cols-2">
          {displayList.map((post) => (
            <article
              key={post.slug}
              className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-bold tracking-wider text-primary uppercase ring-1 ring-sky-200/70">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-3 font-medium">
                  <span>{post.publishedAt}</span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Clock className="h-3 w-3 text-amber-500" />
                    {post.readingMinutes} min
                  </span>
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl leading-snug font-bold text-navy transition group-hover:text-primary">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                {post.excerpt}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-[11px] font-medium text-slate-400">
                  {post.sections.length} sections
                </span>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary transition group-hover:text-amber-600"
                >
                  Read Guide
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft">
          {displayList.map((post) => (
            <article
              key={post.slug}
              className="group flex flex-col gap-4 p-6 transition hover:bg-sky-50/35 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-primary uppercase ring-1 ring-sky-200/70">
                    {post.category}
                  </span>
                  <span className="text-slate-400">{post.publishedAt}</span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Clock className="h-3 w-3 text-amber-500" />
                    {post.readingMinutes} min read
                  </span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-navy transition group-hover:text-primary">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                  {post.excerpt}
                </p>
              </div>
              <Link
                href={`/blog/${post.slug}`}
                className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-navy shadow-sm transition hover:border-primary hover:bg-primary hover:text-white"
              >
                Read
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
