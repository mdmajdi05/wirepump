import Link from "next/link";
import { FileCode2 } from "lucide-react";
import {
  getBlogs,
  getBrandFilterHref,
  getBrands,
  getIndustries,
  getShardManifest,
  getSiteCategories,
  getSitemapChunks,
} from "@/lib/data";
import { buildDirectorySchema, createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";

export const metadata = createPageMetadata({
  title: "HTML Sitemap | WirePump Site Directory",
  description:
    "Browse the complete HTML sitemap for WirePump including core pages, product categories, brands, industries, technical procurement guides, and RFQ pages.",
  path: "/sitemap",
  keywords: [
    "WirePump sitemap",
    "aviation spare parts directory",
    "turbine parts categories",
    "XML sitemap index",
  ],
});

const CHUNK_LABELS: Record<string, string> = {
  static: "Core Pages",
  categories: "Category Pages",
  industries: "Industry Sectors",
  blog: "Procurement Guides",
  products: "Product Records",
};

export default function HtmlSitemapPage() {
  const categories = getSiteCategories();
  const industries = getIndustries();
  const brands = getBrands();
  const blogs = getBlogs();
  const manifest = getShardManifest();
  const chunks = getSitemapChunks();

  const corePages = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "All Product Categories", href: "/categories" },
    { label: "Products Catalog", href: "/products" },
    { label: "Brands & Manufacturers", href: "/brands" },
    { label: "Industries We Serve", href: "/industries" },
    { label: "Quality & Compliance", href: "/quality-compliance" },
    { label: "Blog & Procurement Guides", href: "/blog" },
    { label: "FAQ & Knowledge Base", href: "/faq" },
    { label: "Contact Us", href: "/contact" },
    { label: "Request a Quote", href: "/request-a-quote" },
    { label: "HTML Sitemap", href: "/sitemap" },
  ];

  const absolute = (path: string) =>
    `${SITE_CONFIG.url}${path === "/" ? "" : path}`;

  const schemaItems = [
    ...corePages.map((page) => ({
      name: page.label,
      url: absolute(page.href),
    })),
    ...categories.map((category) => ({
      name: category.name,
      url: absolute(`/categories/${category.slug}`),
      description: category.description,
    })),
    ...industries.map((industry) => ({
      name: industry.name,
      url: absolute(`/industries/${industry.slug}`),
      description: industry.description,
    })),
    ...blogs.map((post) => ({
      name: post.title,
      url: absolute(`/blog/${post.slug}`),
    })),
    ...chunks.map((chunk) => ({
      name: `XML Sitemap Chunk ${chunk.chunkId} (${CHUNK_LABELS[chunk.kind || "products"] || "URLs"})`,
      url: `${SITE_CONFIG.url}/sitemaps/${chunk.chunkId}.xml`,
    })),
  ];

  return (
    <>
      <JsonLd
        data={buildDirectorySchema({
          name: "WirePump HTML Sitemap & XML Sitemap Directory",
          description: `Complete directory of WirePump pages covering ${corePages.length} core pages, ${categories.length} product categories, ${industries.length} industry sectors, ${brands.length} brands, ${blogs.length} procurement guides, and ${chunks.length} numbered XML sitemap children.`,
          path: "/sitemap",
          items: schemaItems,
        })}
      />
      <section className="page-hero py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "HTML Sitemap", path: "/sitemap" },
            ]}
          />
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            HTML Sitemap
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            Navigate every major section of WirePump — core pages,{" "}
            {categories.length} product categories, {brands.length} brand
            filters, {industries.length} industry sectors, and {blogs.length}{" "}
            procurement guides. For search engines, view our chunked{" "}
            <a href="/sitemap.xml" className="text-accent underline">
              XML Sitemap Index
            </a>{" "}
            and the {chunks.length} numbered child sitemaps below.
          </p>
        </div>
      </section>

      <section className="border-b border-border bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold tracking-wider text-navy uppercase">
                <FileCode2 className="h-4 w-4 text-primary" />
                Numbered XML Sitemap Children
              </h2>
              <p className="mt-1 text-xs text-muted">
                Last updated{" "}
                <span className="font-mono">{manifest.generatedAt}</span> · up
                to {manifest.sitemapChunkSize.toLocaleString("en-US")} URLs per
                child sitemap.
              </p>
            </div>
            <a
              href="/sitemap.xml"
              className="inline-flex items-center gap-1.5 rounded-xl border border-primary/25 bg-primary/[0.05] px-3.5 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-white"
            >
              Open Sitemap Index
            </a>
          </div>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {chunks.map((chunk) => (
              <a
                key={chunk.chunkId}
                href={`/sitemaps/${chunk.chunkId}.xml`}
                className="group rounded-xl border border-border/80 bg-surface/60 px-4 py-3 transition hover:border-primary/40 hover:bg-white hover:shadow-soft"
              >
                <span className="block font-mono text-xs font-bold text-primary group-hover:text-accent-strong">
                  /sitemaps/{chunk.chunkId}.xml
                </span>
                <span className="mt-1 block text-[11px] font-semibold text-navy">
                  {CHUNK_LABELS[chunk.kind || "products"] || "URLs"}
                </span>
                <span className="mt-0.5 block text-[11px] text-muted">
                  {chunk.urlCount.toLocaleString("en-US")} URLs
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface py-12">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft">
            <h2 className="text-sm font-bold tracking-wider text-navy uppercase">
              Core Pages
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-primary">
              {corePages.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="hover:text-accent hover:underline">
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft">
            <h2 className="text-sm font-bold tracking-wider text-navy uppercase">
              Product Categories
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-primary">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/categories/${c.slug}`}
                    className="hover:text-accent hover:underline"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft">
            <h2 className="text-sm font-bold tracking-wider text-navy uppercase">
              Industries
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-primary">
              {industries.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={`/industries/${i.slug}`}
                    className="hover:text-accent hover:underline"
                  >
                    {i.name}
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className="mt-6 text-sm font-bold tracking-wider text-navy uppercase">
              Blog Guides
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-primary">
              {blogs.map((b) => (
                <li key={b.slug}>
                  <Link
                    href={`/blog/${b.slug}`}
                    className="hover:text-accent hover:underline"
                  >
                    {b.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft">
            <h2 className="text-sm font-bold tracking-wider text-navy uppercase">
              Brand Filters
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-primary">
              {brands.map((b) => (
                <li key={b.id}>
                  <Link
                    href={getBrandFilterHref(b)}
                    className="hover:text-accent hover:underline"
                  >
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-br from-navy-deep via-navy to-primary/80 p-6 text-white shadow-card sm:col-span-2 sm:flex-row sm:items-center lg:col-span-4">
            <div>
              <h2 className="text-lg font-bold">
                Looking for a Specific Part or Page?
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-300">
                Search the catalog by part number, NSN, CAGE, category, or
                brand, or send your RFQ to{" "}
                <a
                  href="mailto:sales@wirepump.com"
                  className="font-mono font-semibold text-accent hover:text-white"
                >
                  sales@wirepump.com
                </a>
                . General questions can be sent to{" "}
                <a
                  href="mailto:contactus@wirepump.com"
                  className="font-mono font-semibold text-accent hover:text-white"
                >
                  contactus@wirepump.com
                </a>
                .
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Link
                href="/products"
                className="rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition hover:bg-accent-hover"
              >
                Search Products
              </Link>
              <Link
                href="/contact"
                className="rounded-xl border border-white/20 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
