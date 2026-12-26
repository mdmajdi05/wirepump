import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { buildBreadcrumbSchema } from "@/lib/seo";
import JsonLd from "./JsonLd";

interface BreadcrumbItem {
  name: string;
  path: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  dark?: boolean;
}

export default function Breadcrumbs({ items, dark = false }: BreadcrumbsProps) {
  return (
    <>
      <JsonLd data={buildBreadcrumbSchema(items)} />
      <nav aria-label="Breadcrumb" className="mb-5">
        <ol
          className={`flex flex-wrap items-center gap-1.5 text-xs ${
            dark ? "text-slate-300/80" : "text-muted"
          }`}
        >
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={item.path} className="inline-flex items-center gap-1.5">
                {isLast ? (
                  <span
                    className={`font-semibold ${dark ? "text-white" : "text-navy"}`}
                    aria-current="page"
                  >
                    {item.name}
                  </span>
                ) : (
                  <>
                    <Link
                      href={item.path}
                      className={`transition ${
                        dark
                          ? "hover:text-accent"
                          : "hover:text-primary"
                      }`}
                    >
                      {item.name}
                    </Link>
                    <ChevronRight className="h-3 w-3 opacity-55" />
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
