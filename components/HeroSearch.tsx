"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";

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
    router.push(
      trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products"
    );
  }

  return (
    <div
      className={
        isLight
          ? "w-full max-w-2xl rounded-[1.15rem] bg-gradient-to-r from-[#0f172a] via-[#2563eb] to-[#60a5fa] p-[1.5px] shadow-[0_18px_40px_-22px_rgba(15,23,42,0.28)] transition-shadow duration-200 focus-within:shadow-[0_22px_46px_-20px_rgba(37,99,235,0.35)]"
          : "w-full max-w-2xl"
      }
    >
      <form
        onSubmit={handleSubmit}
        className={
          isLight
            ? "group flex w-full flex-col gap-2 rounded-[1rem] bg-gradient-to-r from-white via-[#f8fafc] to-[#f1f5f9] p-2 sm:flex-row sm:items-center"
            : "group flex w-full flex-col gap-2 rounded-2xl border border-white/15 bg-white/[0.08] p-2 shadow-[0_28px_70px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl transition focus-within:border-accent/50 sm:flex-row sm:items-center"
        }
        role="search"
        aria-label="Search aviation and turbine spare parts"
      >
        <div className="relative flex flex-1 items-center">
          <span
            className={
              isLight
                ? "pointer-events-none absolute left-2 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f172a] to-[#2563eb] text-white shadow-sm transition-transform duration-200 group-focus-within:scale-105"
                : "pointer-events-none absolute left-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-accent"
            }
          >
            <Search className="h-4 w-4" strokeWidth={2.2} />
          </span>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search part number, NSN, brand, or component..."
            className={
              isLight
                ? "h-12 w-full rounded-xl bg-transparent pr-10 pl-14 text-base font-medium text-navy-deep outline-none placeholder:font-normal placeholder:text-slate-400 sm:text-sm"
                : "h-12 w-full rounded-xl bg-transparent pr-10 pl-14 text-base font-medium text-white outline-none placeholder:font-normal placeholder:text-slate-300 sm:text-sm"
            }
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className={
                isLight
                  ? "absolute right-2 flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-blue-50 hover:text-primary"
                  : "absolute right-2 flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              }
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className={
            isLight
              ? "group/btn inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-primary-hover sm:w-auto"
              : "group/btn inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-navy-deep shadow-sm transition duration-200 hover:bg-slate-100 sm:w-auto"
          }
        >
          <span>Search parts</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5"
            strokeWidth={2}
          />
        </button>
      </form>
    </div>
  );
}
