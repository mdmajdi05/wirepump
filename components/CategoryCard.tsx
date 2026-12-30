import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { SiteCategory } from "@/lib/types";
import CategoryIcon from "./CategoryIcon";

interface CategoryCardProps {
  category: SiteCategory;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex h-full min-w-0 flex-col items-center rounded-xl border border-slate-200 bg-white p-5 text-center transition-colors hover:border-slate-300 hover:bg-slate-50/40 sm:p-6"
    >
      <div className="flex w-full items-center justify-center border-b border-slate-200 pb-4 sm:pb-5">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-[#f4f6f9] text-slate-700 transition-colors group-hover:border-primary/30 group-hover:bg-sky-50 group-hover:text-primary sm:h-20 sm:w-20">
          <CategoryIcon
            categoryOrIcon={`${category.icon || ""} ${category.name} ${category.slug}`}
            className="h-8 w-8 sm:h-10 sm:w-10"
            strokeWidth={1.5}
          />
        </div>
      </div>

      <p className="mt-4 max-w-full break-words text-xs text-slate-500 sm:mt-5">
        {category.group}
      </p>

      <h3 className="mt-1 max-w-full break-words font-display text-base leading-snug font-medium text-navy-deep transition-colors group-hover:text-primary">
        {category.name}
      </h3>

      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
        {category.description}
      </p>

      <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-medium text-primary transition-colors group-hover:text-navy-deep">
        Explore category
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
      </span>
    </Link>
  );
}
