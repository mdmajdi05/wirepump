"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

export default function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-2xl flex-col gap-2 rounded-2xl border border-white/15 bg-white/[0.06] p-2 shadow-[0_28px_70px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:flex-row"
      role="search"
      aria-label="Search aviation and turbine spare parts"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search part number, NSN, brand, or component..."
          className="h-12 w-full rounded-xl border border-transparent bg-navy-deep/55 pr-4 pl-11 text-sm text-white outline-none transition placeholder:text-slate-400 focus:border-accent/60 focus:bg-navy-deep focus:ring-2 focus:ring-accent/25"
        />
      </div>
      <button
        type="submit"
        className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-sm font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
      >
        Search Parts
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </button>
    </form>
  );
}
