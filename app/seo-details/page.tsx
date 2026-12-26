import Link from "next/link";
import { ChevronDown } from "lucide-react";
import SeoAuditToolbar from "@/components/SeoAuditToolbar";
import { buildSeoAuditDocument } from "@/lib/seo-audit-data";
import type { PageAudit, SeoPageOption } from "@/lib/seo-audit-types";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Page-Wise SEO Details & Technical Audit",
  description:
    "Protected internal page-wise SEO documentation and technical audit for WirePump.",
  path: "/seo-details",
  noIndex: true,
});

function lengthBadge(value: number, limit: number) {
  const over = value > limit;
  return (
    <span
      className={`ml-1.5 inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
        over
          ? "bg-amber-100 text-amber-800"
          : "bg-emerald-100 text-emerald-800"
      }`}
    >
      {value} chars{over ? ` (>${limit})` : ""}
    </span>
  );
}

function Pill({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "navy" | "accent" | "emerald" | "amber" | "rose" }) {
  const tones: Record<string, string> = {
    slate: "border-border bg-surface text-ink",
    navy: "border-navy/20 bg-navy/[0.06] text-navy",
    accent: "border-accent/40 bg-accent-soft text-accent-strong",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-800",
    amber: "border-amber-200 bg-amber-50 text-amber-800",
    rose: "border-rose-200 bg-rose-50 text-rose-800",
  };
  return (
    <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

function ListBlock({
  title,
  items,
  empty = "None",
}: {
  title: string;
  items: string[];
  empty?: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-bold tracking-[0.14em] text-muted uppercase">
        {title}
      </p>
      {items.length === 0 ? (
        <p className="mt-1.5 text-xs text-muted">{empty}</p>
      ) : (
        <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-ink">
          {items.map((item, idx) => (
            <li key={`${item}-${idx}`} className="flex gap-1.5">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary/60" />
              <span className="break-words">{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PageAuditCard({
  page,
  family,
  defaultOpen = false,
}: {
  page: PageAudit;
  family: SeoPageOption["family"];
  defaultOpen?: boolean;
}) {
  const body = (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-xl border border-border/70 bg-surface/50 p-4 text-xs sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-bold tracking-[0.14em] text-muted uppercase">Metadata Title (source)</p>
          <p className="mt-1 font-medium break-words text-navy">
            {page.metadataTitle}
            {lengthBadge(page.metadataTitleLength, 60)}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold tracking-[0.14em] text-muted uppercase">Rendered &lt;title&gt;</p>
          <p className="mt-1 font-medium break-words text-navy">
            {page.renderedTitle}
            {lengthBadge(page.renderedTitleLength, 60)}
          </p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-[10px] font-bold tracking-[0.14em] text-muted uppercase">Meta Description</p>
          <p className="mt-1 leading-relaxed break-words text-ink">
            {page.metaDescription}
            {lengthBadge(page.metaDescriptionLength, 160)}
          </p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-[10px] font-bold tracking-[0.14em] text-muted uppercase">Meta Keywords</p>
          {page.metaKeywords.length > 0 ? (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {page.metaKeywords.map((keyword) => (
                <Pill key={keyword} tone="navy">{keyword}</Pill>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-muted">None — keywords field omitted from metadata.</p>
          )}
        </div>
        <div>
          <p className="text-[10px] font-bold tracking-[0.14em] text-muted uppercase">Canonical URL</p>
          <p className="mt-1 font-mono break-all text-primary">{page.canonical}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold tracking-[0.14em] text-muted uppercase">Robots / Directives</p>
          <p className="mt-1 break-words">{page.robots}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold tracking-[0.14em] text-muted uppercase">Open Graph</p>
          <p className="mt-1 break-all">
            type: <span className="font-mono">{page.ogType}</span> · locale <span className="font-mono">en_US</span> · site_name{" "}
            <span className="font-mono">WirePump</span>
          </p>
          <p className="mt-0.5 font-mono text-[11px] break-all text-muted">{page.ogImage}</p>
          <p className="mt-0.5 text-[11px] text-muted">Twitter card: <span className="font-mono">summary_large_image</span> (same title/description/image)</p>
        </div>
        <div>
          <p className="text-[10px] font-bold tracking-[0.14em] text-muted uppercase">H1</p>
          <p className="mt-1 font-semibold text-navy">{page.h1}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <p className="text-[10px] font-bold tracking-[0.14em] text-muted uppercase">Heading Outline (H1 + sections)</p>
            <div className="mt-2 space-y-1">
              <p className="text-xs font-semibold text-navy">H1 · {page.h1}</p>
              {page.headings.map((heading, idx) => (
                <p
                  key={`${heading.level}-${heading.text}-${idx}`}
                  className={`text-xs text-ink ${heading.level === "H3" ? "pl-4 text-muted" : "font-medium"}`}
                >
                  <span className="mr-1.5 font-mono text-[10px] font-bold text-primary">{heading.level}</span>
                  {heading.text}
                </p>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-bold tracking-[0.14em] text-muted uppercase">JSON-LD Schema</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Pill tone="slate">Organization (global layout)</Pill>
              <Pill tone="slate">WebSite + SearchAction (global layout)</Pill>
              {page.schema.length === 0 ? (
                <Pill tone="rose">No page-level schema (protected noindex page)</Pill>
              ) : (
                page.schema.map((schema) => (
                  <Pill key={schema} tone="emerald">{schema}</Pill>
                ))
              )}
            </div>
          </div>

          {page.faq && (
            <div className="rounded-xl border border-border/70 bg-white p-3.5">
              <p className="text-[10px] font-bold tracking-[0.14em] text-muted uppercase">FAQ Block &amp; FAQPage Schema</p>
              <p className="mt-1 text-xs text-ink">
                Heading: <span className="font-semibold text-navy">{page.faq.heading}</span>
              </p>
              <p className="mt-1 text-xs text-muted">
                FAQPage JSON-LD coverage:{" "}
                <span
                  className={
                    page.faq.count === page.faq.schemaCount
                      ? "font-semibold text-emerald-700"
                      : "font-semibold text-amber-700"
                  }
                >
                  {page.faq.count === page.faq.schemaCount
                    ? "Full — visible questions and schema match"
                    : "Partial — coverage gap between visible questions and schema"}
                </span>
              </p>
              {page.faq.sections && (
                <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                  Sections: {page.faq.sections.join(" · ")}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <ListBlock title="Internal Links (page content)" items={page.internalLinks} />
          <ListBlock title="External Links / Contact Actions" items={page.externalLinks} />
          <ListBlock title="CTAs & Conversion Paths" items={page.ctas} />
          <ListBlock title="Page Notes & Findings" items={page.notes} />
        </div>
      </div>
    </div>
  );

  return (
    <details
      open={defaultOpen}
      data-seo-collapsible
      data-seo-page-card
      data-seo-page-item
      data-page-family={family}
      data-page-path={page.path}
      data-page-label={page.label}
      data-page-h1={page.h1}
      className="group rounded-2xl border border-border/80 bg-white p-4 shadow-soft open:shadow-card sm:p-5"
    >
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 list-none [&::-webkit-details-marker]:hidden">
        <div className="min-w-0">
          <p className="font-mono text-xs font-semibold text-primary">{page.path}</p>
          <h3 className="mt-0.5 text-sm font-bold text-navy">
            {page.label}
            <span className="ml-2 font-normal text-muted">— {page.h1}</span>
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Pill tone={page.renderedTitleLength > 60 ? "amber" : "emerald"}>
            {page.renderedTitleLength}-char title
          </Pill>
          <Pill tone={page.metaDescriptionLength > 160 ? "amber" : "emerald"}>
            {page.metaDescriptionLength}-char desc
          </Pill>
          <Pill tone={page.metaKeywords.length > 0 ? "emerald" : "slate"}>
            {page.metaKeywords.length > 0 ? "meta keywords" : "no meta keywords"}
          </Pill>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/[0.06] px-3 py-1.5 text-[11px] font-bold text-primary transition group-hover:border-primary/50 group-hover:bg-primary group-hover:text-white">
            <span className="group-open:hidden">Expand Page</span>
            <span className="hidden group-open:inline">Collapse Page</span>
            <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
          </span>
        </div>
      </summary>
      <div className="mt-4 border-t border-border/70 pt-4">{body}</div>
    </details>
  );
}

function TableShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-border/70">
      <table className="w-full min-w-[760px] border-collapse text-left text-xs">
        {children}
      </table>
    </div>
  );
}

export default function SeoDetailsPage() {
  const doc = buildSeoAuditDocument();
  const { global } = doc;
  const firstCategory = doc.categoryPages[0];
  const firstProduct = doc.productPages[0];

  const pageOptions: SeoPageOption[] = [
    ...doc.corePages.map((page) => ({
      path: page.path,
      label: page.label,
      family: "core" as const,
    })),
    ...doc.categoryPages.map((page) => ({
      path: page.path,
      label: page.name,
      family: "category" as const,
    })),
    ...doc.industryPages.map((page) => ({
      path: page.path,
      label: page.name,
      family: "industry" as const,
    })),
    ...doc.blogPages.map((page) => ({
      path: page.path,
      label: page.title,
      family: "blog" as const,
    })),
    ...doc.productPages.map((page) => ({
      path: page.path,
      label: `${page.partNumber} — ${page.displayTitle}`,
      family: "product" as const,
    })),
    {
      path: doc.protectedPage.path,
      label: doc.protectedPage.label,
      family: "core" as const,
    },
  ];

  const toc = [
    ["global-baseline", "1. Document Control & Global SEO Baseline"],
    ["core-pages", "2. Core Page-by-Page SEO Details"],
    ["category-pages", "3. Category Pages"],
    ["industry-pages", "4. Industry Pages"],
    ["blog-pages", "5. Blog / Guide Pages"],
    ["product-pages", "6. Product Pages"],
    ["sitemap-coverage", "7. XML & HTML Sitemap Coverage"],
    ["schema-inventory", "8. Structured Data (JSON-LD) Inventory"],
    ["keyword-map", "9. Keyword Research & Page Mapping"],
    ["internal-links", "10. Internal Linking Architecture"],
    ["external-links", "11. External Link Inventory"],
    ["technical-assets", "12. Technical SEO Assets & Headers"],
    ["aeo-checklist", "13. AEO / GEO / Entity Readiness Checklist"],
    ["recommendations", "14. Prioritized Optimization Recommendations"],
    ["sources", "15. Data Sources & Reproducibility"],
  ] as const;

  return (
    <div className="bg-surface py-10 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="rounded-2xl border border-navy bg-navy p-6 text-white shadow-card sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider text-accent uppercase">
                Protected Route · proxy.ts Basic Auth · noindex, nofollow, noarchive
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                {doc.protectedPage.h1}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
                Comprehensive, page-by-page SEO documentation for every public page
                family on WirePump: metadata, descriptions, keywords, headings, schema,
                internal/external links, CTAs, sitemap coverage, technical SEO assets,
                AEO/GEO readiness, and prioritized recommendations. Generated from the
                same authoritative data loaders used by the live site.
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Canonical base: <span className="font-mono text-white">{global.siteUrl}</span> · Data manifest:{" "}
                <span className="font-mono">{global.manifestGeneratedAt}</span> · Page generated:{" "}
                <span className="font-mono">{new Date().toISOString()}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-white/30 px-3 py-1.5 font-mono hover:border-accent hover:text-accent"
              >
                /sitemap.xml
              </a>
              <a
                href="/robots.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-white/30 px-3 py-1.5 font-mono hover:border-accent hover:text-accent"
              >
                /robots.txt
              </a>
              <a
                href="/llms.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-white/30 px-3 py-1.5 font-mono hover:border-accent hover:text-accent"
              >
                /llms.txt
              </a>
              <Link
                href="/sitemap"
                className="border border-white/30 px-3 py-1.5 font-mono hover:border-accent hover:text-accent"
              >
                /sitemap
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["XML Sitemap Index", "Numbered Children", "Index entries use /sitemaps/N.xml with manifest lastmod"],
              ["Product Detail Pages", "Quotation-Only", "No prices, offers, ratings, live stock, or fabricated reviews"],
              ["Category & Industry Pages", "Static Generation", "Platform groups, product categories, part categories & sectors"],
              ["Brand Directory", "Grouped References", "FSG categories and leading manufacturer links"],
              ["Blog Guides", "Procurement & Technical", "RFQ, obsolescence, condition and sourcing articles"],
              ["Core Static Pages", "Sitemap Chunk 0", "Home, catalog, brands, industries, blog, contact and more"],
              ["Sitemap Chunks", "Numbered Children", "Static, categories, industries, blog and product chunks"],
              ["Protection", "Basic Auth", "401/503 fail-closed · X-Robots-Tag noindex"],
            ].map(([label, value, note]) => (
              <div key={label} className="rounded-xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
                <p className="text-[10px] font-bold tracking-[0.14em] text-slate-300 uppercase">{label}</p>
                <p className="mt-1 font-display text-lg font-bold text-white">{value}</p>
                <p className="mt-1 text-[11px] leading-snug text-slate-400">{note}</p>
              </div>
            ))}
          </div>
        </div>

        <SeoAuditToolbar pages={pageOptions} />

        {/* TOC */}
        <nav
          aria-label="SEO document table of contents"
          className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft sm:p-6"
        >
          <p className="text-[11px] font-bold tracking-[0.16em] text-accent-strong uppercase">
            Table of Contents
          </p>
          <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {toc.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="font-medium text-primary hover:text-accent-strong hover:underline">
                  {label}
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-3 border-t border-border/70 pt-3 text-xs text-muted">
            Filtering and offline copy: use the Page Filter &amp; Export bar above to
            filter by page family, search, or jump to a specific page, then click
            Export CSV to download the matching page audit rows. You can also use
            your browser&apos;s Print → Save as PDF. This
            document is server-rendered, requires Basic Auth, sends{" "}
            <code className="bg-surface px-1 py-0.5 font-mono">X-Robots-Tag: noindex, nofollow, noarchive</code>,
            and is excluded from robots.txt and all XML sitemaps.
          </p>
        </nav>

        {/* 1. Global Baseline */}
        <section id="global-baseline" className="scroll-mt-24 rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold text-navy">1. Document Control &amp; Global SEO Baseline</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Site-wide constants applied to every route by root layout metadata,
            <code className="mx-1 bg-surface px-1 py-0.5 font-mono text-[11px]">createPageMetadata()</code>
            in <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">lib/seo.ts</code>, and{" "}
            <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">SITE_CONFIG</code>.
          </p>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <dl className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/70 text-xs">
              {[
                ["Canonical site URL", global.siteUrl],
                ["Site name / legal name", `${global.siteName} · ${global.legalName}`],
                ["Tagline", global.tagline],
                ["Default meta description", global.description],
                ["NAP address", global.address],
                ["Phone", `${global.phone} (tel:+17137660381)`],
                ["Sales / RFQ email", global.salesEmail],
                ["General inquiries email", global.generalEmail],
                ["Business hours", global.hours],
              ].map(([label, value]) => (
                <div key={label} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[180px_1fr]">
                  <dt className="font-semibold text-navy">{label}</dt>
                  <dd className="break-words text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <dl className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/70 text-xs">
              {[
                ["Title template", `${global.titleTemplate} — applied to every child page; Home renders without suffix`],
                ["Default title", global.defaultTitle],
                ["metadataBase", global.metadataBase],
                ["HTML lang", `${global.htmlLang} (en-US content; no hreflang alternates)`],
                ["Open Graph locale / type", `${global.ogLocale} · website`],
                ["Twitter card", global.twitterCard],
                ["Default OG image", `${global.defaultOgImage} (1200×630)`],
                ["Logo path", global.logoPath],
                ["Data manifest timestamp", global.manifestGeneratedAt],
                ["Authoritative data files", global.dataFiles.join(" · ")],
                ["Protected namespace", "/seo-details (Basic Auth via proxy.ts; 401 without credentials; 503 if env creds unset)"],
              ].map(([label, value]) => (
                <div key={label} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[180px_1fr]">
                  <dt className="font-semibold text-navy">{label}</dt>
                  <dd className="break-words text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <h3 className="mt-7 text-base font-bold text-navy">
            Brand Group Summary (data/brands.json — shown on /categories, /brands, /llms.txt; intentionally removed from Home)
          </h3>
          <TableShell>
            <thead className="bg-surface text-navy">
              <tr>
                <th className="px-3 py-2 font-semibold">Brand Group</th>
                <th className="px-3 py-2 font-semibold">Leading Brands</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {doc.brandGroupSummary.map((group) => (
                <tr key={group.group}>
                  <td className="px-3 py-2 font-medium text-navy">{group.group}</td>
                  <td className="px-3 py-2 text-muted">{group.leaders.join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <p className="mt-2 text-[11px] text-muted">
            Note: the brand-group summary lists group names and leading brands only. Brand and part counts are intentionally omitted from the summary tables on /categories, /brands, and this audit view; catalog listings, cards, and product pages show no catalog totals.
          </p>
        </section>

        {/* 2. Core Pages */}
        <section id="core-pages" data-seo-page-section="core" className="scroll-mt-24 space-y-4">
          <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold text-navy">2. Core Page-by-Page SEO Details</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Every static page in sitemap chunk <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">0.xml</code>.
              Each card lists exact metadata source values, final rendered title after the layout
              template, canonical, robots, OG/Twitter, H1 and section outline, JSON-LD schema,
              FAQ schema coverage, internal/external links, CTAs, and page-specific findings.
              Use the Expand Page / Collapse Page control on each card to reveal its audit details.
            </p>
          </div>
          {doc.corePages.map((page) => (
            <PageAuditCard key={page.path} page={page} family="core" />
          ))}
        </section>

        {/* 3. Category Pages */}
        <section id="category-pages" data-seo-page-section="category" className="scroll-mt-24 space-y-4">
          <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold text-navy">3. Category Pages</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              All category pages are generated by{" "}
              <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">app/categories/[slug]/page.tsx</code>{" "}
              with <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">generateStaticParams()</code> covering
              every slug in{" "}
              <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">data/site-categories.json</code>.
            </p>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-border/70 bg-surface/50 p-4">
                <p className="text-[11px] font-bold tracking-[0.14em] text-accent-strong uppercase">Shared Metadata Template</p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink">
                  <li><strong>Title:</strong> <code className="font-mono">{"{category.name} | B2B Spare Parts"}</code> → rendered <code className="font-mono">{"{category.name} | B2B Spare Parts | WirePump"}</code></li>
                  <li><strong>Description:</strong> <code className="font-mono">truncateMeta(category.description, 155)</code></li>
                  <li><strong>Canonical:</strong> <code className="font-mono">{`${global.siteUrl}/categories/{slug}`}</code></li>
                  <li><strong>OG / Twitter image:</strong> <code className="font-mono">category.image</code>; if image ends with <code className="font-mono">.svg</code> → <code className="font-mono">/images/hero-turbine.jpg</code> (SVG-backed categories use the fallback)</li>
                  <li><strong>Keywords field:</strong> <code className="font-mono">{"[name, `${name} supplier`, group, `${maker} parts`?, ...features.slice(0,4)]"}</code></li>
                </ul>
              </div>
              <div className="rounded-xl border border-border/70 bg-surface/50 p-4">
                <p className="text-[11px] font-bold tracking-[0.14em] text-accent-strong uppercase">Shared Section, Schema &amp; Link Template</p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink">
                  <li><strong>H1:</strong> <code className="font-mono">{"{category.name}"}</code>; hero shows group label, description, features, Request Category Quote + Open Full RFQ Form</li>
                  <li><strong>Sections:</strong> Sourcing {`{name}`} (Featured Component Families, Related Procurement Guides, Sourcing Notes for Better RFQs, What to Include in a {`{name}`} RFQ, sales/general email links) → CatalogBrowser (fixed category, initial SSR product cards, brand/keyword filters, /api/products pagination) → Explore Related Categories → {`{name}`} FAQs</li>
                  <li><strong>JSON-LD:</strong> CollectionPage + ItemList (initial SSR product cards, ascending order) · FAQPage · BreadcrumbList (Home → Categories → {`{name}`}) · global Organization + WebSite</li>
                  <li><strong>Internal links:</strong> Breadcrumb (/, /categories), initial product cards → /products/[slug], related categories → /categories/[slug], matched guides → /blog/[slug], /categories (Explore Related Categories + CategoryCard context), /request-a-quote</li>
                  <li><strong>External links / CTAs:</strong> mailto sales@wirepump.com, mailto contactus@wirepump.com, QuoteButton on hero + product cards, Request Category Quote, Open Full RFQ Form</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft sm:p-6">
            <h3 className="text-base font-bold text-navy">Representative Category Page (full audit card)</h3>
            <div className="mt-3">
              <PageAuditCard page={firstCategory} family="category" defaultOpen />
            </div>
          </div>

          <details data-seo-collapsible className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft sm:p-6">
            <summary className="cursor-pointer text-base font-bold text-navy">
              Show all category page rows (metadata, schema, related links, SSR catalog)
            </summary>
            <TableShell>
              <thead className="bg-surface text-navy">
                <tr>
                  <th className="px-3 py-2 font-semibold">Path / Slug</th>
                  <th className="px-3 py-2 font-semibold">Group · Maker</th>
                  <th className="px-3 py-2 font-semibold">H1 / Rendered Title</th>
                  <th className="px-3 py-2 font-semibold">Desc</th>
                  <th className="px-3 py-2 font-semibold">Keywords</th>
                  <th className="px-3 py-2 font-semibold">Schema</th>
                  <th className="px-3 py-2 font-semibold">FAQ Schema / SSR Catalog</th>
                  <th className="px-3 py-2 font-semibold">Links (related cats / guides)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {doc.categoryPages.map((category) => (
                  <tr
                    key={category.slug}
                    data-seo-page-item
                    data-page-family="category"
                    data-page-path={`/categories/${category.slug}`}
                    data-page-label={category.name}
                    data-page-h1={category.h1}
                    className="align-top"
                  >
                    <td className="px-3 py-2">
                      <p className="font-mono text-primary">/categories/{category.slug}</p>
                      <p className="mt-0.5 text-[10px] text-muted">{category.name}</p>
                    </td>
                    <td className="px-3 py-2">{category.group}{category.maker ? ` · ${category.maker}` : ""}</td>
                    <td className="max-w-[320px] px-3 py-2">
                      <p className="break-words">{category.renderedTitle}</p>
                      {lengthBadge(category.renderedTitleLength, 60)}
                    </td>
                    <td className="px-3 py-2">
                      {lengthBadge(category.metaDescriptionLength, 160)}
                    </td>
                    <td className="px-3 py-2 text-center">
                      {category.metaKeywords.length > 0 ? (
                        <span className="font-semibold text-emerald-700">Yes</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2">{category.schema.join(", ")}</td>
                    <td className="px-3 py-2">
                      {category.faq && category.faq.count > 0 ? "FAQ schema" : "No FAQ"} ·{" "}
                      {category.catalogSsrItems > 0 ? "SSR catalog" : "No SSR catalog"}
                    </td>
                    <td className="max-w-[260px] px-3 py-2 text-[11px] text-muted">
                      <p>Cats: {category.relatedCategorySlugs.join(", ") || "—"}</p>
                      <p>Guides: {category.relatedGuideSlugs.join(", ") || "—"}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
          </details>
        </section>

        {/* 4. Industry Pages */}
        <section id="industry-pages" data-seo-page-section="industry" className="scroll-mt-24 space-y-4">
          <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold text-navy">4. Industry Sector Pages</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Generated by <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">app/industries/[slug]/page.tsx</code>{" "}
              with static params for every sector. Each page includes a sector overview (longDescription),
              Sector RFQ Focus (rfqNote), Typical Platforms &amp; Equipment (platformSlugs), Frequently Requested Component Groups
              (keyParts), Sector RFQ Checklist, hero + sidebar RFQ CTAs, Related Categories, Related Brands (all mapped
              brands → /products?brand=[slug]), Related Procurement Guides, and sector FAQs. Titles intentionally include
              “| WirePump” in source metadata and therefore render a duplicated suffix via the layout template (see recommendations).
            </p>
          </div>
          {doc.industryPages.map((industry) => (
            <PageAuditCard key={industry.slug} page={industry} family="industry" />
          ))}
        </section>

        {/* 5. Blog Pages */}
        <section id="blog-pages" data-seo-page-section="blog" className="scroll-mt-24 space-y-4">
          <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold text-navy">5. Blog / Procurement Guide Pages</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Generated by <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">app/blog/[slug]/page.tsx</code> from{" "}
              <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">data/blogs.json</code>. Metadata title is{" "}
              <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">post.title.slice(0, 60)</code> and description is{" "}
              <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">post.description.slice(0, 160)</code>; no meta keywords
              field. Each article renders an “In This Guide” anchor TOC, numbered H2 sections from{" "}
              <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">post.sections</code>, author box (WirePump Sourcing Desk),
              responsive in-page TOC links, related categories (matched by exact slug from relatedCategorySlugs), related guides,
              sourcing desk contact block, RFQ CTA, and BLOG_FAQS with FAQPage schema.
            </p>
          </div>
          {doc.blogPages.map((post, idx) => (
            <PageAuditCard key={post.slug} page={post} family="blog" defaultOpen={idx === 0} />
          ))}
        </section>

        {/* 6. Product Pages */}
        <section id="product-pages" data-seo-page-section="product" className="scroll-mt-24 space-y-4">
          <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold text-navy">
              6. Product Detail Pages
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Product URLs are listed in sitemap chunks <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">4.xml</code>,{" "}
              <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">5.xml</code>, and{" "}
              <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">6.xml</code>. A limited static sample of slugs from{" "}
              <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">getAllProductSlugsForStatic(...)</code>{" "}
              is prerendered at build time; the remaining product URLs use the same template and render on demand.
              Every product page is strictly quotation-only: no published prices,
              no live stock quantity, no ratings/reviews, and no Product schema offers.
            </p>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-border/70 bg-surface/50 p-4">
                <p className="text-[11px] font-bold tracking-[0.14em] text-accent-strong uppercase">Metadata Template</p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink">
                  <li><strong>Title:</strong> <code className="font-mono">{"{partNumber} | {displayTitle}"}</code> → rendered + <code className="font-mono">{" | WirePump"}</code></li>
                  <li><strong>Description:</strong> <code className="font-mono">{"Request a B2B quote for {partNumber} ({displayTitle}) by {manufacturer}. Confirm availability, condition, and paperwork from WirePump."}</code> (not truncated{doc.productPages.some((p) => p.metaDescriptionLength > 160) ? " → static sample descriptions exceed 160 chars" : ""})</li>
                  <li><strong>Canonical:</strong> <code className="font-mono">{`${global.siteUrl}/products/{slug}`}</code></li>
                  <li><strong>Keywords:</strong> none (metadata field omitted)</li>
                  <li><strong>OG/Twitter:</strong> default hero-turbine.jpg 1200×630</li>
                </ul>
              </div>
              <div className="rounded-xl border border-border/70 bg-surface/50 p-4">
                <p className="text-[11px] font-bold tracking-[0.14em] text-accent-strong uppercase">Sections, Schema &amp; Links Template</p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink">
                  <li><strong>H1:</strong> <code className="font-mono">{"{displayTitle}"}</code>; hero shows manufacturer badge, PN, category/type label, Request a Quote + prefilled RFQ Form buttons</li>
                  <li><strong>Sections:</strong> Product Overview → How {`{partNumber}`} Is Verified &amp; Quoted (verification steps, Quality &amp; Compliance link) → Identification &amp; Reference Data table (PN/MPN, manufacturer, NSN, CAGE, FSG/FSC, condition, availability/price via written quote) → Technical Specifications (placeholders unless confirmed) → Condition &amp; Documentation Options (condition and document request options) → Cross-Reference Identifiers (when present) → Quotation Checklist sidebar → Packaging, Lead Time &amp; Export + Urgent AOG Support card → Back to category → Related Spare Parts → FAQs for {`{partNumber}`}</li>
                  <li><strong>JSON-LD:</strong> Product (name, sku, mpn, description, brand, manufacturer, category, url, optional NSN PropertyValue; no offers/price/rating/review/image) · FAQPage · BreadcrumbList (Home → Products → Category → PN) · global Organization + WebSite</li>
                  <li><strong>Internal links:</strong> /categories/[slug] (breadcrumb + Back to category), /products, /quality-compliance, /request-a-quote?partNumber=…&amp;productName=…, related /products/[slug]</li>
                  <li><strong>External / CTAs:</strong> mailto sales@wirepump.com, mailto contactus@wirepump.com, tel:+17137660381, Request a Quote (hero + sidebar QuoteButton), RFQ Form, product card Quote actions</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft sm:p-6">
            <h3 className="text-base font-bold text-navy">
              Representative Product Page — /products/{firstProduct.slug} ({firstProduct.partNumber})
            </h3>
            <div className="mt-3">
              <PageAuditCard page={firstProduct} family="product" defaultOpen />
            </div>
          </div>

          <details data-seo-collapsible className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft sm:p-6">
            <summary className="cursor-pointer text-base font-bold text-navy">
              Show all statically prerendered product page rows (sample of the product family)
            </summary>
            <TableShell>
              <thead className="bg-surface text-navy">
                <tr>
                  <th className="px-3 py-2 font-semibold">Path / Part Number</th>
                  <th className="px-3 py-2 font-semibold">Display Title (H1)</th>
                  <th className="px-3 py-2 font-semibold">Manufacturer / Brand</th>
                  <th className="px-3 py-2 font-semibold">Category</th>
                  <th className="px-3 py-2 font-semibold">NSN / CAGE</th>
                  <th className="px-3 py-2 font-semibold">Rendered Title</th>
                  <th className="px-3 py-2 font-semibold">Meta Desc</th>
                  <th className="px-3 py-2 font-semibold">Schema / FAQ</th>
                  <th className="px-3 py-2 font-semibold">Refs / Specs / Related</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {doc.productPages.map((product) => (
                  <tr
                    key={product.slug}
                    data-seo-page-item
                    data-page-family="product"
                    data-page-path={`/products/${product.slug}`}
                    data-page-label={`${product.partNumber} — ${product.displayTitle}`}
                    data-page-h1={product.h1}
                    className="align-top"
                  >
                    <td className="px-3 py-2">
                      <p className="font-mono text-primary break-all">/products/{product.slug}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-muted">PN: {product.partNumber}</p>
                    </td>
                    <td className="max-w-[260px] px-3 py-2 break-words">{product.displayTitle}</td>
                    <td className="px-3 py-2">{product.manufacturer}{product.brand && product.brand !== product.manufacturer ? ` · ${product.brand}` : ""}</td>
                    <td className="px-3 py-2">{product.categoryName || "—"}</td>
                    <td className="px-3 py-2 font-mono text-[10px]">{product.nsn || "—"} / {product.cage || "—"}</td>
                    <td className="max-w-[260px] px-3 py-2">
                      <p className="break-words">{product.renderedTitle}</p>
                      {lengthBadge(product.renderedTitleLength, 60)}
                    </td>
                    <td className="px-3 py-2">
                      {lengthBadge(product.metaDescriptionLength, 160)}
                    </td>
                    <td className="px-3 py-2">{product.schema.join(", ")} · {product.faq ? "FAQ schema" : "No FAQ"}</td>
                    <td className="px-3 py-2 text-center font-mono text-[11px]">
                      {product.crossReferenceCount > 0 ? "Refs" : "—"} / {product.specificationCount > 0 ? "Specs" : "—"} / {product.relatedProductSlugs.length > 0 ? "Related" : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
          </details>
        </section>

        {/* 7. Sitemap Coverage */}
        <section id="sitemap-coverage" className="scroll-mt-24 rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold text-navy">7. XML &amp; HTML Sitemap Coverage</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Sitemap index: <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">{global.siteUrl}/sitemap.xml</code>.
            Each child entry follows the required numbered format{" "}
            <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">{`<sitemap><loc>${global.siteUrl}/sitemaps/N.xml</loc><lastmod>${global.manifestGeneratedAt}</lastmod></sitemap>`}</code>.
            Child sitemaps enforce the numbered filename pattern <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">/sitemaps/[0-9]+.xml</code>,
            return 404 for unknown chunks, and keep each product chunk under the standard sitemap URL
            protocol limit.{" "}
            <code className="font-mono">/seo-details</code> is intentionally excluded.
          </p>

          <TableShell>
            <thead className="bg-surface text-navy">
              <tr>
                <th className="px-3 py-2 font-semibold">Chunk</th>
                <th className="px-3 py-2 font-semibold">Kind</th>
                <th className="px-3 py-2 font-semibold">Source file</th>
                <th className="px-3 py-2 font-semibold">Sample URL</th>
                <th className="px-3 py-2 font-semibold">changefreq / priority</th>
                <th className="px-3 py-2 font-semibold">lastmod rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {doc.sitemapChunks.map((chunk) => (
                <tr key={chunk.chunkId} className="align-top">
                  <td className="px-3 py-2">
                    <a href={`/sitemaps/${chunk.chunkId}.xml`} className="font-mono font-semibold text-primary hover:underline">
                      /sitemaps/{chunk.chunkId}.xml
                    </a>
                  </td>
                  <td className="px-3 py-2">{chunk.kind}</td>
                  <td className="px-3 py-2 font-mono text-[10px]">{chunk.file}</td>
                  <td className="max-w-[240px] px-3 py-2 font-mono text-[10px] break-all">{chunk.sampleUrl}</td>
                  <td className="px-3 py-2 text-[11px]">{chunk.changefreq}<br />priority {chunk.priority}</td>
                  <td className="px-3 py-2 text-[11px] text-muted">{chunk.lastmodRule}</td>
                </tr>
              ))}
            </tbody>
          </TableShell>

          <div className="mt-4 grid gap-3 text-xs leading-relaxed lg:grid-cols-3">
            <div className="rounded-xl border border-border/70 bg-surface/50 p-3.5">
              <p className="font-bold text-navy">Sitemap Index Headers</p>
              <p className="mt-1 text-muted">
                <code className="font-mono">application/xml; charset=utf-8</code> ·{" "}
                <code className="font-mono">Cache-Control: public, max-age=3600, s-maxage=3600</code> · lastmod on every
                index entry is the full ISO <code className="font-mono">manifest.generatedAt</code>.
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface/50 p-3.5">
              <p className="font-bold text-navy">Core Page Priorities (chunk 0)</p>
              <p className="mt-1 text-muted">
                / weekly 1.0 · /products daily 0.9 · /categories weekly 0.9 · /request-a-quote monthly 0.9 · /about, /brands,
                /industries, /blog, /contact monthly/weekly 0.8 · /quality-compliance &amp; /faq monthly 0.7 · /sitemap weekly 0.5.
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface/50 p-3.5">
              <p className="font-bold text-navy">HTML Sitemap (/sitemap)</p>
              <p className="mt-1 text-muted">
                Links core pages, categories, industries, guides, brand filters, and all numbered XML
                chunks; uses CollectionPage + ItemList schema.
              </p>
            </div>
          </div>
        </section>

        {/* 8. Schema Inventory */}
        <section id="schema-inventory" className="scroll-mt-24 rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold text-navy">8. Structured Data (JSON-LD) Inventory</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            All JSON-LD is emitted through <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">components/JsonLd.tsx</code>{" "}
            (server-rendered <code className="font-mono">&lt;script type=&quot;application/ld+json&quot;&gt;</code>) or{" "}
            <code className="bg-surface px-1 py-0.5 font-mono text-[11px]">FaqAccordion.tsx</code>. Global Organization and WebSite
            schemas appear on every page, including this protected one.
          </p>
          <TableShell>
            <thead className="bg-surface text-navy">
              <tr>
                <th className="px-3 py-2 font-semibold">Schema Type</th>
                <th className="px-3 py-2 font-semibold">Builder</th>
                <th className="px-3 py-2 font-semibold">Scope</th>
                <th className="px-3 py-2 font-semibold">Fields Emitted</th>
                <th className="px-3 py-2 font-semibold">Omitted Fields / Notes</th>
                <th className="px-3 py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {doc.schemaInventory.map((row) => (
                <tr key={row.type} className="align-top">
                  <td className="px-3 py-2 font-semibold text-navy">{row.type}</td>
                  <td className="px-3 py-2 font-mono text-[10px]">{row.builder}</td>
                  <td className="max-w-[280px] px-3 py-2 text-[11px]">{row.scope}</td>
                  <td className="max-w-[280px] px-3 py-2 text-[11px]">{row.requiredFields}</td>
                  <td className="max-w-[260px] px-3 py-2 text-[11px] text-muted">{row.omittedFields}</td>
                  <td className="px-3 py-2 text-[11px]">
                    <Pill tone={row.status.startsWith("Active") ? "emerald" : "amber"}>{row.status}</Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </section>

        {/* 9. Keyword Map */}
        <section id="keyword-map" className="scroll-mt-24 rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold text-navy">9. Keyword Research &amp; Page Mapping</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Primary/secondary keyword targeting, search intent, and title alignment for core pages,
            category pages, industry pages, blog guides, plus product-detail and brand-filter templates.
          </p>
          <div className="mt-4 max-h-[760px] overflow-auto rounded-xl border border-border/70">
            <table className="w-full min-w-[900px] border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-surface text-navy">
                <tr>
                  <th className="px-3 py-2 font-semibold">Target Page</th>
                  <th className="px-3 py-2 font-semibold">Primary Keyword</th>
                  <th className="px-3 py-2 font-semibold">Secondary / Long-Tail</th>
                  <th className="px-3 py-2 font-semibold">Intent</th>
                  <th className="px-3 py-2 font-semibold">Title &amp; Metadata Alignment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {doc.keywordMap.map((row) => (
                  <tr key={row.page} className="align-top">
                    <td className="px-3 py-2 font-mono text-[11px] break-all text-primary">{row.page}</td>
                    <td className="px-3 py-2 font-medium text-navy">{row.primary}</td>
                    <td className="max-w-[320px] px-3 py-2 text-muted">{row.secondary}</td>
                    <td className="px-3 py-2">{row.intent}</td>
                    <td className="max-w-[320px] px-3 py-2 text-[11px]">{row.titleAlignment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 10. Internal Link Hub */}
        <section id="internal-links" className="scroll-mt-24 rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold text-navy">10. Internal Linking Architecture</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Global navigation chrome (Navbar, Footer, floating Chatbot/Contact widget) appears on every public page;
            per-page content links are listed in the page audit cards above. This table maps the primary internal-link hubs.
          </p>
          <TableShell>
            <thead className="bg-surface text-navy">
              <tr>
                <th className="px-3 py-2 font-semibold">Hub / Component</th>
                <th className="px-3 py-2 font-semibold">Targets</th>
                <th className="px-3 py-2 font-semibold">Placement</th>
                <th className="px-3 py-2 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {doc.internalLinkHub.map((row) => (
                <tr key={row.label} className="align-top">
                  <td className="px-3 py-2 font-semibold text-navy">{row.label}</td>
                  <td className="max-w-[360px] px-3 py-2 font-mono text-[10px] break-words text-primary">{row.href}</td>
                  <td className="max-w-[320px] px-3 py-2 text-[11px]">{row.placement}</td>
                  <td className="max-w-[300px] px-3 py-2 text-[11px] text-muted">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </section>

        {/* 11. External Links */}
        <section id="external-links" className="scroll-mt-24 rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold text-navy">11. External Link &amp; Contact Action Inventory</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            External links are intentionally limited to direct contact actions (phone, sales email, general email) and the
            QuoteModal webmail compose choices. No social, partner, marketplace, or review-platform links are rendered.
          </p>
          <TableShell>
            <thead className="bg-surface text-navy">
              <tr>
                <th className="px-3 py-2 font-semibold">Label</th>
                <th className="px-3 py-2 font-semibold">Href</th>
                <th className="px-3 py-2 font-semibold">Placement</th>
                <th className="px-3 py-2 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {doc.externalLinkInventory.map((row) => (
                <tr key={row.label} className="align-top">
                  <td className="px-3 py-2 font-semibold text-navy">{row.label}</td>
                  <td className="max-w-[280px] px-3 py-2 font-mono text-[10px] break-all text-primary">{row.href}</td>
                  <td className="max-w-[360px] px-3 py-2 text-[11px]">{row.placement}</td>
                  <td className="max-w-[280px] px-3 py-2 text-[11px] text-muted">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </section>

        {/* 12. Technical Assets */}
        <section id="technical-assets" className="scroll-mt-24 rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold text-navy">12. Technical SEO Assets, Headers &amp; Endpoints</h2>
          <TableShell>
            <thead className="bg-surface text-navy">
              <tr>
                <th className="px-3 py-2 font-semibold">Asset / Route</th>
                <th className="px-3 py-2 font-semibold">Kind</th>
                <th className="px-3 py-2 font-semibold">Status</th>
                <th className="px-3 py-2 font-semibold">Content-Type</th>
                <th className="px-3 py-2 font-semibold">Indexing</th>
                <th className="px-3 py-2 font-semibold">Caching</th>
                <th className="px-3 py-2 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {doc.technicalAssets.map((row) => (
                <tr key={row.path} className="align-top">
                  <td className="px-3 py-2 font-mono text-[11px] font-semibold text-primary break-all">{row.path}</td>
                  <td className="max-w-[200px] px-3 py-2 text-[11px]">{row.kind}</td>
                  <td className="max-w-[180px] px-3 py-2 text-[11px]">{row.status}</td>
                  <td className="max-w-[180px] px-3 py-2 font-mono text-[10px] break-words">{row.contentType}</td>
                  <td className="max-w-[220px] px-3 py-2 text-[11px]">{row.indexing}</td>
                  <td className="max-w-[180px] px-3 py-2 font-mono text-[10px] break-words">{row.cacheControl}</td>
                  <td className="max-w-[360px] px-3 py-2 text-[11px] text-muted">{row.details}</td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </section>

        {/* 13. AEO / GEO Checklist */}
        <section id="aeo-checklist" className="scroll-mt-24 rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold text-navy">13. AEO / GEO / Entity Readiness Checklist</h2>
          <ul className="mt-4 grid gap-2 text-xs leading-relaxed text-ink lg:grid-cols-2">
            {doc.aeoChecklist.map((item) => (
              <li key={item} className="flex gap-2 rounded-xl border border-border/70 bg-surface/50 px-3.5 py-2.5">
                <span className="font-bold text-emerald-700">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 14. Recommendations */}
        <section id="recommendations" className="scroll-mt-24 rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold text-navy">14. Prioritized Optimization Recommendations</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Findings are documented rather than silently changing production metadata. Priorities:{" "}
            <Pill tone="rose">P1</Pill> high-impact fixes, <Pill tone="amber">P2</Pill> medium-term improvements,{" "}
            <Pill tone="slate">P3</Pill> low-risk enhancements / maintenance.
          </p>
          <TableShell>
            <thead className="bg-surface text-navy">
              <tr>
                <th className="px-3 py-2 font-semibold">Priority</th>
                <th className="px-3 py-2 font-semibold">Area</th>
                <th className="px-3 py-2 font-semibold">Finding</th>
                <th className="px-3 py-2 font-semibold">Recommendation</th>
                <th className="px-3 py-2 font-semibold">Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {doc.recommendations.map((row, idx) => (
                <tr key={`${row.area}-${idx}`} className="align-top">
                  <td className="px-3 py-2">
                    <Pill tone={row.priority === "P1" ? "rose" : row.priority === "P2" ? "amber" : "slate"}>
                      {row.priority}
                    </Pill>
                  </td>
                  <td className="max-w-[180px] px-3 py-2 font-semibold text-navy">{row.area}</td>
                  <td className="max-w-[340px] px-3 py-2 text-[11px]">{row.finding}</td>
                  <td className="max-w-[340px] px-3 py-2 text-[11px]">{row.recommendation}</td>
                  <td className="max-w-[240px] px-3 py-2 text-[11px] text-muted">{row.impact}</td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </section>

        {/* 15. Sources */}
        <section id="sources" className="scroll-mt-24 rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold text-navy">15. Data Sources &amp; Reproducibility</h2>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-border/70 bg-surface/50 p-4 text-xs leading-relaxed text-ink">
              <p className="text-[11px] font-bold tracking-[0.14em] text-accent-strong uppercase">Authoritative Data Files</p>
              <ul className="mt-2 space-y-1 font-mono text-[11px]">
                <li>data/products.json — product records → sharded index + sitemap chunks 4–6</li>
                <li>data/brands.json — brand records organized into brand groups</li>
                <li>data/categories.json — fsgCategories, industries, productCategories, partCategories</li>
                <li>data/site-categories.json — category pages across platform groups</li>
                <li>data/blogs.json — procurement guides</li>
              </ul>
              <p className="mt-3 text-muted">
                Shards, slug map, index-lite, and sitemap chunks are generated into{" "}
                <code className="font-mono">data/shards/</code> by <code className="font-mono">npm run shard</code>{" "}
                (scripts/shard-script.js). Manifest timestamp: <span className="font-mono">{global.manifestGeneratedAt}</span>.
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-surface/50 p-4 text-xs leading-relaxed text-ink">
              <p className="text-[11px] font-bold tracking-[0.14em] text-accent-strong uppercase">Source Modules &amp; Verification</p>
              <ul className="mt-2 space-y-1 text-[11px]">
                <li><code className="font-mono">lib/seo-audit-data.ts</code> — builds this AuditDocument from lib/data.ts</li>
                <li><code className="font-mono">lib/seo.ts</code> — metadata helper + all schema builders</li>
                <li><code className="font-mono">lib/faqs.ts</code> — static + dynamic FAQ generators for categories, products, and industries</li>
                <li><code className="font-mono">lib/site-config.ts</code> — NAP, nav, contact config</li>
                <li><code className="font-mono">proxy.ts</code> + <code className="font-mono">next.config.ts</code> — Basic Auth + X-Robots-Tag noindex protection</li>
                <li><code className="font-mono">app/robots.ts</code>, <code className="font-mono">app/sitemap.xml/route.ts</code>, <code className="font-mono">app/sitemaps/[chunk]/route.ts</code></li>
                <li><code className="font-mono">scripts/verify-site.js</code> — automated production verification (<code className="font-mono">npm run verify</code>)</li>
              </ul>
              <p className="mt-3 text-muted">
                All data is served from the authoritative JSON files; catalog counts are intentionally
                omitted from this protected audit view. Regenerate shards and re-verify after any data change.
              </p>
            </div>
          </div>

          <div className="mt-4">
            <PageAuditCard page={doc.protectedPage} family="core" />
          </div>
        </section>
      </div>
    </div>
  );
}
