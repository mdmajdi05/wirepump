import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { SiteCategory } from "@/lib/types";
import CategoryIcon from "./CategoryIcon";

interface CategoryCardProps {
  category: SiteCategory;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  const isSvg = category.image.endsWith(".svg");
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-white shadow-soft transition duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-card"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-alt">
        <Image
          src={category.image}
          alt={`${category.name} spare parts category`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          unoptimized={isSvg}
          className="object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/55 via-navy-deep/0 to-transparent opacity-80" />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-navy-deep/70 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase shadow-sm backdrop-blur-md">
          <CategoryIcon
            categoryOrIcon={category.icon}
            className="h-3 w-3 text-accent"
          />
          <span>{category.group}</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-semibold leading-snug text-navy transition group-hover:text-primary">
          {category.name}
        </h3>
        <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted">
          {category.description}
        </p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-bold text-primary transition group-hover:text-accent-strong">
          Explore Category
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
