import type { NextRequest } from "next/server";
import { buildSeoAuditDocument } from "@/lib/seo-audit-data";
import type { PageAudit } from "@/lib/seo-audit-types";

export const dynamic = "force-dynamic";

type PageFamily = "core" | "category" | "industry" | "blog" | "product";

const FAMILY_LABELS: Record<PageFamily, string> = {
  core: "Core",
  category: "Category",
  industry: "Industry",
  blog: "Blog",
  product: "Product",
};

function csvCell(value: unknown) {
  const text = Array.isArray(value) ? value.join(" | ") : String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function faqCoverage(page: PageAudit) {
  if (!page.faq) return "No FAQ";
  return page.faq.count === page.faq.schemaCount
    ? "Full — visible FAQ and schema match"
    : "Partial — coverage gap between visible FAQ and schema";
}

export async function GET(request: NextRequest) {
  const doc = buildSeoAuditDocument();
  const familyFilter = request.nextUrl.searchParams.get("family") || "all";
  const pathFilter = request.nextUrl.searchParams.get("path") || "";
  const query = (request.nextUrl.searchParams.get("q") || "").trim().toLowerCase();

  const pages: Array<{ family: PageFamily; page: PageAudit }> = [
    ...doc.corePages.map((page) => ({ family: "core" as const, page })),
    ...doc.categoryPages.map((page) => ({ family: "category" as const, page })),
    ...doc.industryPages.map((page) => ({ family: "industry" as const, page })),
    ...doc.blogPages.map((page) => ({ family: "blog" as const, page })),
    ...doc.productPages.map((page) => ({ family: "product" as const, page })),
  ];

  const filtered = pages.filter(({ family, page }) => {
    if (familyFilter !== "all" && family !== familyFilter) return false;
    if (pathFilter && page.path !== pathFilter) return false;
    if (query) {
      const haystack = `${page.path} ${page.label} ${page.h1}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const headers = [
    "Family",
    "Path",
    "Label",
    "H1",
    "Metadata Title",
    "Rendered Title",
    "Rendered Title Length",
    "Meta Description",
    "Meta Description Length",
    "Meta Keywords",
    "Canonical URL",
    "Robots / Directives",
    "OG Type",
    "OG Image",
    "JSON-LD Schema",
    "FAQ Coverage",
    "Internal Links",
    "External Links",
    "CTAs",
    "Page Notes & Findings",
  ];

  const rows = filtered.map(({ family, page }) =>
    [
      FAMILY_LABELS[family],
      page.path,
      page.label,
      page.h1,
      page.metadataTitle,
      page.renderedTitle,
      String(page.renderedTitleLength),
      page.metaDescription,
      String(page.metaDescriptionLength),
      page.metaKeywords,
      page.canonical,
      page.robots,
      page.ogType,
      page.ogImage,
      page.schema,
      faqCoverage(page),
      page.internalLinks,
      page.externalLinks,
      page.ctas,
      page.notes,
    ]
      .map(csvCell)
      .join(",")
  );

  const csv = `\uFEFF${[headers.map(csvCell).join(","), ...rows].join("\r\n")}\r\n`;

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="wirepump-seo-audit.csv"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}
