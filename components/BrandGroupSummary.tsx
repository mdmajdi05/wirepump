import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BrandGroupSummary as BrandGroupSummaryItem } from "@/lib/types";

interface BrandGroupSummaryProps {
  summaries: BrandGroupSummaryItem[];
}

export default function BrandGroupSummary({
  summaries,
}: BrandGroupSummaryProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-white shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-gradient-to-r from-navy-deep via-navy to-primary/80 px-5 py-4 text-white sm:px-6">
        <div>
          <p className="text-[10px] font-bold tracking-[0.18em] text-accent uppercase">
            Brand Group Summary
          </p>
          <h3 className="mt-1 text-base font-bold sm:text-lg">
            Brand Groups &amp; Leading Manufacturers
          </h3>
        </div>
        <Link
          href="/brands"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.08] px-3.5 py-1.5 text-[11px] font-bold text-white backdrop-blur-md transition hover:border-accent/60 hover:bg-accent hover:text-navy-deep"
        >
          Brands Directory
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-left text-sm">
          <caption className="sr-only">
            WirePump brand groups and leading manufacturer references derived
            from data/brands.json
          </caption>
          <thead>
            <tr className="border-b border-border/70 bg-surface text-[10px] tracking-[0.14em] text-muted uppercase">
              <th scope="col" className="px-5 py-3 font-bold sm:px-6">
                Groups
              </th>
              <th scope="col" className="px-5 py-3 font-bold sm:px-6">
                Leaders
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {summaries.map((summary, index) => (
              <tr
                key={summary.group}
                className="align-middle transition hover:bg-surface/60"
              >
                <th scope="row" className="px-5 py-3.5 font-normal sm:px-6">
                  <span className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-mono text-[10px] font-bold text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[13px] font-bold text-navy">
                      {summary.group}
                    </span>
                  </span>
                </th>
                <td className="px-5 py-3.5 sm:px-6">
                  <div className="flex flex-wrap gap-1.5">
                    {summary.leaders.map((leader) => (
                      <Link
                        key={leader.slug}
                        href={`/products?brand=${encodeURIComponent(leader.slug)}`}
                        className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-navy transition hover:border-primary/40 hover:bg-primary hover:text-white"
                      >
                        {leader.name}
                      </Link>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
