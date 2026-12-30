import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProductIndexItem } from "@/lib/types";
import CategoryIcon from "./CategoryIcon";
import QuoteButton from "./QuoteButton";

interface ProductCardProps {
  product: ProductIndexItem;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-soft transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card">
      {/* Subtle top accent reveal on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-navy-deep via-primary to-accent transition-transform duration-300 group-hover:scale-x-100"
      />

      {/* Clickable header linking straight to product detail */}
      <Link
        href={`/products/${product.slug}`}
        className="flex items-start justify-between gap-3 border-b border-slate-200/80 bg-gradient-to-b from-[#f7f8fa] to-white p-4 transition-colors group-hover:from-[#f0f4f9]"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors group-hover:border-primary/30 group-hover:bg-navy-deep group-hover:text-accent">
          <CategoryIcon
            categoryOrIcon={product.siteCategorySlug || product.categorySlug}
            className="h-5 w-5"
            strokeWidth={1.5}
          />
        </div>
        <div className="min-w-0 flex-1 text-right">
          <span className="inline-block max-w-full truncate rounded-md border border-sky-200/80 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-navy-deep">
            {product.manufacturer}
          </span>
          <p className="mt-1.5 truncate font-mono text-[13px] font-semibold tracking-tight text-primary">
            {product.partNumber}
          </p>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <p className="truncate text-[11px] font-medium text-slate-500">
          {product.siteCategoryName || product.type}
        </p>
        <h3 className="mt-1 line-clamp-2 font-display text-[15px] leading-snug font-medium text-navy-deep transition-colors group-hover:text-primary">
          <Link href={`/products/${product.slug}`}>{product.displayTitle}</Link>
        </h3>

        {/* Spec strip */}
        <div className="mt-4 grid grid-cols-2 divide-x divide-slate-200 overflow-hidden rounded-xl border border-slate-200/80 bg-[#f6f7f9] text-xs">
          <div className="min-w-0 px-3 py-2">
            <span className="block text-[10px] font-medium text-slate-500">
              NSN ref
            </span>
            <span className="mt-0.5 block truncate font-mono text-[11px] font-medium text-slate-800 tabular-nums">
              {product.nsn || "On RFQ"}
            </span>
          </div>
          <div className="min-w-0 px-3 py-2">
            <span className="block text-[10px] font-medium text-slate-500">
              Condition
            </span>
            <span className="mt-0.5 block truncate text-[11px] font-medium text-slate-800">
              {product.condition || "Verify on RFQ"}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-auto flex items-center gap-2 pt-4">
          <QuoteButton
            partNumber={product.partNumber}
            productName={product.displayTitle}
            className="flex-1 rounded-lg bg-accent px-3 py-2.5 text-center text-xs font-medium text-navy-deep transition-colors hover:bg-accent-hover"
          >
            Request quote
          </QuoteButton>
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
          >
            Details
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </article>
  );
}
