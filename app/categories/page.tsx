import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Filter,
  Layers,
  ListChecks,
} from "lucide-react";
import {
  getBrandGroupSummariesAsync,
  getCatalogCountsAsync,
  getFsgCategoriesAsync,
  getSiteCategoriesAsync,
} from "@/lib/catalog-service";
import { CATEGORIES_FAQS } from "@/lib/faqs";
import { buildDirectorySchema, createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import Breadcrumbs from "@/components/Breadcrumbs";
import BrandGroupSummary from "@/components/BrandGroupSummary";
import CategoriesDirectory from "@/components/CategoriesDirectory";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import QuoteButton from "@/components/QuoteButton";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  title: "Product Categories | Aviation & Turbine Parts",
  description:
    "Explore WirePump spare parts categories: turbine and aircraft spare parts, instrumentation, valves, automation, electrical, rotating equipment, and aviation test equipment.",
  path: "/categories",
});

const CATEGORY_GUIDES = [
  {
    title: "Identify the Exact Component Family",
    desc: "Each category groups parts with similar function, documentation expectations, and sourcing channels — so you reach the right verification workflow quickly.",
    icon: Layers,
  },
  {
    title: "Filter by Brand, Part Number & Keyword",
    desc: "Open any category to browse its quotation-based catalog, then combine the locked category filter with OEM brand and part-number search.",
    icon: Filter,
  },
  {
    title: "Quote Condition & Paperwork Together",
    desc: "State acceptable condition and mandatory release documents on every line item so our desk proposes only supply options that can meet your requirement.",
    icon: ListChecks,
  },
];

const MULTI_CATEGORY_POINTS = [
  "Consolidate turbine hardware, instrumentation, valves, bearings, electrical components, and test equipment under one RFQ.",
  "Receive one coordinated written quotation with consistent condition and documentation statements.",
  "Reduce vendor administration and coordinate freight from a single Houston point of contact.",
  "Split long lists into firm outage requirements and inspection-contingent options.",
];

export default async function CategoriesPage() {
  const [
    { data: categories },
    fsgCategories,
    brandGroups,
    {
      siteCategoryCount,
      siteCategoryGroupCount,
      brandCount,
      brandGroupCount,
      industryCount,
    },
  ] = await Promise.all([
    getSiteCategoriesAsync(),
    getFsgCategoriesAsync(),
    getBrandGroupSummariesAsync(),
    getCatalogCountsAsync(),
  ]);

  return (
    <>
      <JsonLd
        data={buildDirectorySchema({
          name: "WirePump Product Categories",
          description: `Browse ${siteCategoryCount} sourcing categories across ${siteCategoryGroupCount} platform groups, plus ${brandCount} OEM brand references in ${brandGroupCount} brand groups.`,
          path: "/categories",
          items: categories.map((c) => ({
            name: c.name,
            url: `${SITE_CONFIG.url}/categories/${c.slug}`,
            description: c.description,
          })),
        })}
      />
      <section className="page-hero py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Categories", path: "/categories" },
            ]}
          />
          <p className="eyebrow text-accent">Catalog Architecture</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            All Product Categories
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
            Browse {siteCategoryCount.toLocaleString()} sourcing categories
            {siteCategoryGroupCount > 1
              ? ` across ${siteCategoryGroupCount.toLocaleString()} platform groups`
              : ""}
            , backed by {brandCount.toLocaleString()} OEM brand references
            {brandGroupCount > 1
              ? ` in ${brandGroupCount.toLocaleString()} brand groups`
              : ""}{" "}
            and {industryCount.toLocaleString()} industry sectors. Every page
            supports quotation-based B2B sourcing with brand and part-number
            filtering.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <QuoteButton className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover">
              Request a Category Quote
              <ArrowRight className="h-3.5 w-3.5" />
            </QuoteButton>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-white/10"
            >
              Search the Full Catalog
            </Link>
          </div>
        </div>
      </section>

      {/* How categories help */}
      <section className="border-b border-border bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {CATEGORY_GUIDES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border/80 bg-surface/60 p-5 transition duration-300 hover:border-primary/30 hover:bg-white hover:shadow-soft"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-accent">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h2 className="mt-4 text-base font-bold text-navy">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="eyebrow text-accent-strong">
              {categories.length.toLocaleString()} Category Pages
              {siteCategoryGroupCount > 1
                ? ` · ${siteCategoryGroupCount.toLocaleString()} Platform Groups`
                : ""}
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Explore Categories
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Search or filter by platform group. Each category page includes an
              overview, component highlights, RFQ inputs, a filterable catalog,
              and dedicated FAQs.
            </p>
          </div>
          <CategoriesDirectory categories={categories} />
        </div>
      </section>

      {/* Brand group summary derived from data/brands.json */}
      <section className="border-t border-border bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow text-accent-strong">
                Brand Coverage Snapshot
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                Brand Groups at a Glance
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Manufacturer references grouped by component family. Each group
                highlights leading brands for quick sourcing orientation.
              </p>
            </div>
            <Link
              href="/brands"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:text-accent"
            >
              Explore All Brands
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <BrandGroupSummary summaries={brandGroups} />
        </div>
      </section>

      {/* Multi-category sourcing */}
      <section className="border-t border-border bg-white py-14">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="eyebrow text-accent-strong">One Coordinated Desk</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Sourcing Across Multiple Categories?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Outage bills of materials and shop-visit kits rarely fit a single
              part family. Rather than splitting requirements across many
              suppliers, send the complete list to one quotation desk.
            </p>
            <ul className="mt-5 space-y-3 text-sm text-ink">
              {MULTI_CATEGORY_POINTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <QuoteButton className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover">
                Submit Multi-Line RFQ
                <ArrowRight className="h-3.5 w-3.5" />
              </QuoteButton>
              <Link
                href="/request-a-quote"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-5 py-2.5 text-xs font-bold text-navy shadow-soft transition hover:border-primary/40 hover:text-primary"
              >
                Open RFQ Form
              </Link>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Prefer email? Send spreadsheets or BOM lists to{" "}
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="font-mono font-semibold text-primary hover:text-accent"
              >
                {SITE_CONFIG.email}
              </a>
              . General catalog questions can go to{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-mono font-semibold text-primary hover:text-accent"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              .
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-deep via-navy to-primary/80 p-6 text-white shadow-card sm:p-8">
              <div className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -top-6 -right-2 h-28 w-28 rounded-full border border-accent/15" />
              <p className="text-[10px] font-bold tracking-[0.18em] text-accent uppercase">
                Typical Multi-Category RFQ
              </p>
              <h3 className="mt-2 text-xl font-bold">
                Planned Turbine Outage Package
              </h3>
              <div className="mt-5 space-y-2.5 text-xs">
                {[
                  { cat: "Turbine Parts", item: "Hot gas path blades, nozzles & combustion liners" },
                  { cat: "Instrumentation", item: "Vibration probes, transmitters & RTDs" },
                  { cat: "Valves & Actuators", item: "Control valves, solenoids & positioners" },
                  { cat: "Mechanical Power Transmission", item: "Bearings, gear units & couplings" },
                  { cat: "Electrical & Motors", item: "Motors, breakers & power distribution" },
                ].map((row) => (
                  <div
                    key={row.cat}
                    className="flex flex-col gap-0.5 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                  >
                    <span className="font-semibold text-white">{row.cat}</span>
                    <span className="text-slate-300">{row.item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[11px] leading-relaxed text-slate-300">
                One RFQ, one written quote, one freight plan — with firm and
                contingency lines clearly separated.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FSG Reference Classification Table */}
      <section className="border-t border-border bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow text-accent-strong">NSN / FSC Alignment</p>
              <h2 className="mt-3 text-2xl font-bold text-navy sm:text-3xl">
                Federal Supply Group (FSG) Reference
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Federal Supply Group and Federal Supply Classification codes
                group similar commodity types under the federal catalog system.
                Buyers referencing NSNs or government solicitations use these
                codes to locate comparable component families quickly. FSG/FSC
                values are provided for reference orientation and do not
                replace the exact part number on your RFQ.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:text-accent"
            >
              Search All Parts
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fsgCategories.map((fsg) => (
              <div
                key={fsg.id}
                className="rounded-xl border border-border/80 bg-white p-4 shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-primary">
                    FSG {fsg.fsg} · FSC {fsg.fsc}
                  </span>
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-navy">
                  {fsg.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {fsg.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="border-t border-border bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion items={CATEGORIES_FAQS} />
        </div>
      </div>
    </>
  );
}
