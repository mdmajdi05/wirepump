"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

interface HeroSearchProps {
  variant?: "light" | "dark";
}

export default function HeroSearch({ variant = "light" }: HeroSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const isLight = variant === "light";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={
        isLight
          ? "flex w-full max-w-2xl flex-col gap-2 rounded-xl border border-slate-300/90 bg-white p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:flex-row"
          : "flex w-full max-w-2xl flex-col gap-2 rounded-xl border border-white/15 bg-white/[0.06] p-1.5 backdrop-blur sm:flex-row"
      }
      role="search"
      aria-label="Search aviation and turbine spare parts"
    >
      <div className="relative flex-1">
        <Search
          className={
            isLight
              ? "pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-slate-400"
              : "pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-slate-400"
          }
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search part number, NSN, brand, or component..."
          className={
            isLight
              ? "h-11 w-full rounded-lg border border-slate-200/70 bg-slate-50/80 pr-4 pl-11 text-base text-navy-deep outline-none transition placeholder:text-slate-400 focus:border-primary/50 focus:bg-white focus:ring-2 focus:ring-primary/15 sm:text-sm"
              : "h-11 w-full rounded-lg border border-transparent bg-navy-deep/55 pr-4 pl-11 text-base text-white outline-none transition placeholder:text-slate-400 focus:border-accent/60 focus:bg-navy-deep focus:ring-2 focus:ring-accent/25 sm:text-sm"
          }
        />
      </div>
      <button
        type="submit"
        className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-navy-deep transition-colors hover:bg-accent-hover sm:w-auto"
      >
        Search parts
        <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
      </button>
    </form>
  );
}
