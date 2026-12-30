import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Lightbulb,
  Mail,
  Inbox,
} from "lucide-react";
import {
  getSiteCategoryBySlugAsync,
  queryProductsAsync,
} from "@/lib/catalog-service";
import {
  getGuidesForSiteCategories,
  getRelatedSiteCategories,
  getSiteCategories,
} from "@/lib/data";
import { getCategoryFaqs } from "@/lib/faqs";
import {
  buildCollectionSchema,
  createPageMetadata,
  truncateMeta,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import Breadcrumbs from "@/components/Breadcrumbs";
import CatalogBrowser from "@/components/CatalogBrowser";
import CategoryIcon from "@/components/CategoryIcon";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import QuoteButton from "@/components/QuoteButton";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return getSiteCategories().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getSiteCategoryBySlugAsync(slug);
  if (!category) return {};

  return createPageMetadata({
    title: `${category.name} | B2B Spare Parts`,
    description: truncateMeta(category.description),
    path: `/categories/${category.slug}`,
    ogImage: "/images/hero-aviation-light.jpg",
    keywords: [
      category.name,
      `${category.name} supplier`,
      category.group,
      ...(category.maker ? [`${category.maker} parts`] : []),
      ...category.features.slice(0, 4),
    ],
  });
}

const RFQ_INPUTS = [
  "Exact part number with dash revision or modification suffix",
  "Equipment make, model, and serial number where applicable",
  "Required quantity and target need-by date",
  "Acceptable condition and any alternates",
  "Mandatory documentation or release requirements",
];

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getSiteCategoryBySlugAsync(slug);
  if (!category) notFound();

  const { data: initialData } = await queryProductsAsync({
    category: slug,
    page: 1,
    pageSize: 12,
  });
  const faqs = getCategoryFaqs(category);
  const relatedCategories = getRelatedSiteCategories(slug, 4);
  const relatedGuides = getGuidesForSiteCategories([slug], 3);

  const schemaItems = initialData.items.map((p) => ({
    name: `${p.partNumber} - ${p.displayTitle}`,
    url: `${SITE_CONFIG.url}/products/${p.slug}`,
  }));

  return (
    <>
      <JsonLd data={buildCollectionSchema(category, schemaItems)} />

      {/* Category Header */}
      <section className="page-hero py-12 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-7">
            <Breadcrumbs
              dark
              items={[
                { name: "Home", path: "/" },
                { name: "Categories", path: "/categories" },
                { name: category.name, path: `/categories/${category.slug}` },
              ]}
            />
            <p className="text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">
              {category.group}
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
              {category.name}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {category.description}
            </p>

            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {category.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-center gap-2 text-xs text-slate-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <QuoteButton
                subject={`RFQ: ${category.name}`}
                productName={category.name}
                className="rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
              >
                Request Category Quote
              </QuoteButton>
              <Link
                href="/request-a-quote"
                className="rounded-xl border border-white/20 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-white/10"
              >
                Open Full RFQ Form
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] p-10 text-center backdrop-blur-sm">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-accent">
                <CategoryIcon
                  categoryOrIcon={`${category.icon || ""} ${category.name} ${category.slug}`}
                  className="h-12 w-12"
                  strokeWidth={1.5}
                />
              </div>
              <div className="mt-6 w-full border-t border-white/10 pt-5">
                <p className="text-xs text-slate-300">{category.group}</p>
                <p className="mt-1 font-display text-lg font-medium text-white">
                  {category.name}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Overview + RFQ Inputs */}
      <section className="border-b border-border bg-white py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="eyebrow text-accent-strong">Category Overview</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy">
              Sourcing {category.name}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink">
              {category.longDescription ||
                category.intro ||
                category.description}
            </p>
            {category.maker && (
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/[0.08] px-3 py-1 text-[11px] font-semibold text-primary">
                <span className="text-muted">Platform / OEM reference:</span>{" "}
                {category.maker}
              </p>
            )}

            {category.features.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-bold text-navy">
                  Featured Component Families
                </h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {category.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 rounded-xl border border-border/70 bg-surface/60 px-3.5 py-2.5 text-xs leading-relaxed text-ink"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {relatedGuides.length > 0 && (
              <div className="mt-6 rounded-2xl border border-border/80 bg-surface/60 p-5">
                <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-accent-strong uppercase">
                  <BookOpen className="h-3.5 w-3.5" />
                  Related Procurement Guides
                </h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {relatedGuides.map((guide) => (
                    <Link
                      key={guide.slug}
                      href={`/blog/${guide.slug}`}
                      className="group flex items-start justify-between gap-3 rounded-xl border border-border/70 bg-white px-3.5 py-3 transition hover:border-primary/40 hover:shadow-soft"
                    >
                      <span>
                        <span className="block text-[10px] font-semibold tracking-wider text-muted uppercase">
                          {guide.category} · {guide.readingMinutes} min
                        </span>
                        <span className="mt-1 block text-xs leading-snug font-bold text-navy group-hover:text-primary">
                          {guide.title}
                        </span>
                      </span>
                      <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-primary transition group-hover:translate-x-0.5" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-5 lg:col-span-5">
            {category.sourcingNotes && category.sourcingNotes.length > 0 && (
              <div className="rounded-2xl border border-border/80 bg-surface/60 p-6">
                <h3 className="flex items-center gap-2 text-sm font-bold text-navy">
                  <Lightbulb className="h-4 w-4 text-accent-strong" />
                  Sourcing Notes for Better RFQs
                </h3>
                <div className="mt-4 space-y-4">
                  {category.sourcingNotes.map((note) => (
                    <div
                      key={note.title}
                      className="border-l-2 border-accent/70 pl-3.5"
                    >
                      <p className="text-sm font-semibold text-navy">
                        {note.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        {note.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <h3 className="flex items-center gap-2 text-sm font-bold text-navy">
                <ClipboardList className="h-4 w-4 text-primary" />
                What to Include in a {category.name} RFQ
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-ink">
                {RFQ_INPUTS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border/70 pt-3.5 text-[11px]">
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="inline-flex items-center gap-1.5 font-mono font-semibold text-primary hover:text-accent"
                >
                  <Mail className="h-3 w-3" />
                  {SITE_CONFIG.email}
                </a>
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="inline-flex items-center gap-1.5 font-mono font-semibold text-primary hover:text-accent"
                >
                  <Inbox className="h-3 w-3" />
                  {SITE_CONFIG.contactEmail}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filtered Catalog */}
      <section className="bg-surface py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-border/80 bg-white p-8 text-center text-sm text-muted shadow-soft">
                Loading {category.name} catalog...
              </div>
            }
          >
            <CatalogBrowser fixedCategory={slug} initialData={initialData} />
          </Suspense>
        </div>
      </section>

      {/* Related Categories */}
      <section className="border-t border-border bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow text-accent-strong">Keep Browsing</p>
              <h2 className="mt-2 text-xl font-bold text-navy">
                Explore Related Categories
              </h2>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-accent-strong"
            >
              All Categories
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedCategories.map((rc) => (
              <Link
                key={rc.slug}
                href={`/categories/${rc.slug}`}
                className="group flex flex-col rounded-xl border border-border/80 bg-surface/50 p-4 shadow-soft transition hover:border-primary hover:bg-white"
              >
                <span className="text-[10px] font-semibold tracking-wider text-accent uppercase">
                  {rc.group}
                </span>
                <h3 className="mt-1 text-sm font-semibold text-navy group-hover:text-primary">
                  {rc.name}
                </h3>
                <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-primary">
                  Browse
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Category FAQs */}
      <div className="border-t border-border bg-surface">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion items={faqs} heading={`${category.name} FAQs`} />
        </div>
      </div>
    </>
  );
}
