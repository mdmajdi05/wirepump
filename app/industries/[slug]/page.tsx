import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Inbox,
  Mail,
  Phone,
} from "lucide-react";
import { getIndustryBySlugAsync } from "@/lib/catalog-service";
import {
  getBrandFilterHref,
  getBrandsForIndustry,
  getGuidesForSiteCategories,
  getIndustries,
  getSiteCategoriesForIndustry,
  getSiteCategoryBySlug,
} from "@/lib/data";
import { getIndustryFaqs } from "@/lib/faqs";
import { buildDirectorySchema, createPageMetadata, truncateMeta } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import Breadcrumbs from "@/components/Breadcrumbs";
import CategoryIcon from "@/components/CategoryIcon";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import QuoteButton from "@/components/QuoteButton";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return getIndustries().map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = await getIndustryBySlugAsync(slug);
  if (!industry) return {};

  return createPageMetadata({
    title: `${industry.name} Spare Parts | WirePump`,
    description: truncateMeta(industry.description),
    path: `/industries/${industry.slug}`,
    keywords: [
      `${industry.name} spare parts`,
      `${industry.name} parts supplier`,
      ...industry.keyParts.slice(0, 4),
    ],
  });
}

const SECTOR_RFQ_CHECKLIST = [
  "Equipment model, serial number, and operating environment",
  "Exact part numbers with dash revisions or OEM drawing references",
  "Required quantity and whether matched or serialized sets apply",
  "Acceptable condition and mandatory release documentation",
  "Target on-site or need-by date, delivery point, and receiving hours",
  "Any export, hazardous-area, or freight-forwarder requirements",
];

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = await getIndustryBySlugAsync(slug);
  if (!industry) notFound();

  const faqs = getIndustryFaqs(industry);
  const categories = getSiteCategoriesForIndustry(industry);
  const relatedBrands = getBrandsForIndustry(industry.id);
  const relatedGuides = getGuidesForSiteCategories(
    categories.map((category) => category.slug),
    3
  );
  const displayedCategories = categories.slice(0, 10);

  const schemaItems = [
    ...displayedCategories.map((category) => ({
      name: category.name,
      url: `${SITE_CONFIG.url}/categories/${category.slug}`,
      description: category.description,
    })),
    ...relatedBrands.map((brand) => ({
      name: brand.name,
      url: `${SITE_CONFIG.url}${getBrandFilterHref(brand)}`,
    })),
  ];

  return (
    <>
      <JsonLd
        data={buildDirectorySchema({
          name: `${industry.name} Spare Parts & Sourcing`,
          description: industry.description,
          path: `/industries/${industry.slug}`,
          items: schemaItems,
        })}
      />
      <section className="page-hero py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Industries", path: "/industries" },
              { name: industry.name, path: `/industries/${industry.slug}` },
            ]}
          />
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent ring-1 ring-accent/25">
              <CategoryIcon categoryOrIcon={industry.icon} className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">
                Industry Sector
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
                {industry.name}
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
                {industry.description}
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <QuoteButton
              subject={`RFQ: ${industry.name}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
            >
              Start a Sector RFQ
              <ArrowRight className="h-3.5 w-3.5" />
            </QuoteButton>
            <Link
              href="/request-a-quote"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-white/10"
            >
              Open Full RFQ Form
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-7 lg:col-span-8">
            <div>
              <p className="eyebrow text-accent-strong">Sector Overview</p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy">
                How WirePump Supports {industry.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink">
                {industry.longDescription}
              </p>
            </div>

            {industry.rfqNote && (
              <div className="rounded-2xl border border-accent/30 bg-accent-soft/60 p-5 text-sm leading-relaxed text-ink">
                <p className="text-[10px] font-bold tracking-[0.16em] text-accent-strong uppercase">
                  Sector RFQ Focus
                </p>
                <p className="mt-1.5">{industry.rfqNote}</p>
              </div>
            )}

            {industry.platformSlugs && industry.platformSlugs.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-navy">
                  Typical Platforms &amp; Equipment
                </h3>
                <p className="mt-1.5 text-xs text-muted">
                  Platform categories commonly referenced by{" "}
                  {industry.name} buyers.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {industry.platformSlugs.map((platformSlug) => {
                    const platform = getSiteCategoryBySlug(platformSlug);
                    return platform ? (
                      <Link
                        key={platform.slug}
                        href={`/categories/${platform.slug}`}
                        className="rounded-full border border-border bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-soft transition hover:border-primary/40 hover:bg-primary hover:text-white"
                      >
                        {platform.name}
                      </Link>
                    ) : (
                      <span
                        key={platformSlug}
                        className="rounded-full border border-border bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-soft"
                      >
                        {platformSlug}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-lg font-bold text-navy">
                Frequently Requested Component Groups
              </h3>
              <p className="mt-1.5 text-xs text-muted">
                Representative part families requested by {industry.name}{" "}
                buyers. Every line is quoted on confirmed part number,
                condition, and available documentation.
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {industry.keyParts.map((part) => (
                  <div
                    key={part}
                    className="rounded-xl border border-border/80 bg-white px-4 py-3 text-sm font-medium text-navy shadow-soft transition hover:border-primary/40 hover:text-primary"
                  >
                    {part}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <h3 className="flex items-center gap-2 text-base font-bold text-navy">
                <ClipboardList className="h-4.5 w-4.5 text-primary" />
                Sector RFQ Checklist
              </h3>
              <p className="mt-1.5 text-xs text-muted">
                Including these details on your first message helps our desk
                verify supply and documentation without back-and-forth.
              </p>
              <ul className="mt-4 grid gap-2.5 text-sm text-ink sm:grid-cols-2">
                {SECTOR_RFQ_CHECKLIST.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-navy-deep via-navy to-primary/80 p-5 text-white shadow-card">
              <h3 className="text-sm font-bold tracking-wider text-accent uppercase">
                Start a Sector RFQ
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Submit part numbers or outage requirements for{" "}
                {industry.name.toLowerCase()} operations. Quotations confirm
                condition, documentation, and lead time in writing.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <QuoteButton
                  subject={`RFQ: ${industry.name}`}
                  className="w-full rounded-xl bg-accent px-4 py-2.5 text-center text-xs font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
                >
                  Request a Quote
                </QuoteButton>
                <Link
                  href="/request-a-quote"
                  className="w-full rounded-xl border border-white/20 bg-white/[0.06] px-4 py-2.5 text-center text-xs font-bold text-white transition hover:border-white/40 hover:bg-white/10"
                >
                  Full RFQ Form
                </Link>
              </div>
              <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-[11px]">
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="flex items-center gap-2 font-mono font-semibold text-slate-200 transition hover:text-accent"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-accent" />
                  {SITE_CONFIG.email}
                </a>
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="flex items-center gap-2 font-mono font-semibold text-slate-200 transition hover:text-accent"
                >
                  <Inbox className="h-3.5 w-3.5 shrink-0 text-accent" />
                  {SITE_CONFIG.contactEmail}
                </a>
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="flex items-center gap-2 font-mono font-semibold text-slate-200 transition hover:text-accent"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-accent" />
                  {SITE_CONFIG.phone}
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft">
              <h3 className="text-sm font-bold text-navy">Related Categories</h3>
              <ul className="mt-3 space-y-2 text-xs">
                {displayedCategories.map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/categories/${cat.slug}`}
                      className="inline-flex items-center gap-1 font-medium text-primary hover:text-accent"
                    >
                      {cat.name}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/categories"
                className="mt-3.5 inline-flex items-center gap-1.5 border-t border-border/70 pt-3 text-xs font-bold text-navy hover:text-primary"
              >
                View all categories
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {relatedBrands.length > 0 && (
              <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-navy">Related Brands</h3>
                  <Link
                    href="/brands"
                    className="text-[11px] font-semibold text-primary hover:text-accent"
                  >
                    All brands
                  </Link>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {relatedBrands.map((brand) => (
                    <Link
                      key={brand.id}
                      href={getBrandFilterHref(brand)}
                      className="rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-navy transition hover:border-primary/40 hover:bg-primary hover:text-white"
                    >
                      {brand.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-border/80 bg-surface/70 p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-navy">
                <BookOpen className="h-4 w-4 text-accent-strong" />
                Related Procurement Guides
              </h3>
              <div className="mt-3 space-y-3">
                {relatedGuides.map((guide) => (
                  <Link
                    key={guide.slug}
                    href={`/blog/${guide.slug}`}
                    className="group block border-b border-border/60 pb-3 last:border-b-0 last:pb-0"
                  >
                    <span className="text-[10px] font-semibold tracking-wider text-accent-strong uppercase">
                      {guide.category}
                    </span>
                    <span className="mt-1 block text-xs leading-snug font-bold text-navy group-hover:text-primary">
                      {guide.title}
                    </span>
                  </Link>
                ))}
              </div>
              <Link
                href="/blog"
                className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-accent-strong"
              >
                All guides
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <div className="border-t border-border bg-surface">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion items={faqs} heading={`${industry.name} FAQs`} />
        </div>
      </div>
    </>
  );
}
