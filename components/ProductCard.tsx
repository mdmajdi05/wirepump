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
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-card">
      <div className="flex items-start justify-between gap-3 border-b border-border/60 bg-gradient-to-br from-surface to-white px-4 py-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-accent shadow-sm transition duration-300 group-hover:bg-primary group-hover:text-white">
          <CategoryIcon
            categoryOrIcon={product.siteCategorySlug || product.categorySlug}
            className="h-5 w-5"
          />
        </div>
        <div className="min-w-0 flex-1 text-right">
          <span className="inline-block max-w-full truncate rounded-full bg-navy/[0.06] px-2.5 py-1 text-[10px] font-semibold tracking-wider text-navy uppercase">
            {product.manufacturer}
          </span>
          <p className="mt-1.5 truncate font-mono text-xs font-semibold text-primary">
            {product.partNumber}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10px] font-semibold tracking-[0.12em] text-muted uppercase">
          {product.siteCategoryName || product.type}
        </p>
        <h3 className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-navy transition group-hover:text-primary">
          <Link href={`/products/${product.slug}`}>{product.displayTitle}</Link>
        </h3>
        <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-1 rounded-xl border border-border/60 bg-surface/70 px-3 py-2.5 text-[11px]">
          <div>
            <span className="block text-[10px] font-medium tracking-wide text-muted uppercase">
              NSN Ref
            </span>
            <span className="mt-0.5 block truncate font-mono font-medium text-ink">
              {product.nsn || "Confirm on RFQ"}
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-medium tracking-wide text-muted uppercase">
              Condition
            </span>
            <span className="mt-0.5 block truncate font-medium text-ink">
              {product.condition || "Verify on RFQ"}
            </span>
          </div>
        </div>

        <div className="mt-auto flex items-center gap-2 pt-4">
          <QuoteButton
            partNumber={product.partNumber}
            productName={product.displayTitle}
            className="flex-1 rounded-lg bg-accent px-3 py-2.5 text-center text-xs font-bold text-navy-deep shadow-sm transition hover:bg-accent-hover hover:shadow-glow"
          >
            Request Quote
          </QuoteButton>
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-border bg-white px-3 py-2.5 text-xs font-semibold text-navy transition hover:border-primary/40 hover:bg-primary/[0.04] hover:text-primary"
          >
            Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
