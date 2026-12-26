import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Factory,
  FileSearch,
  Globe2,
  Inbox,
  Mail,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  getBlogs,
  getBrandFilterHref,
  getBrands,
  getCatalogCounts,
  getFeaturedSiteCategories,
  getFeaturedProducts,
  getIndustries,
} from "@/lib/data";
import { HOME_FAQS } from "@/lib/faqs";
import { createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import CategoryCard from "@/components/CategoryCard";
import CategoryIcon from "@/components/CategoryIcon";
import FaqAccordion from "@/components/FaqAccordion";
import HeroSearch from "@/components/HeroSearch";
import ProductCard from "@/components/ProductCard";
import QuoteButton from "@/components/QuoteButton";

export const metadata = createPageMetadata({
  title: "WirePump | Aviation & Turbine Spare Parts Supplier",
  description:
    "B2B quotation-based supplier of aircraft spare parts, gas turbine components, instrumentation, valves, automation controls, electrical parts, and test equipment from Houston, Texas.",
  path: "/",
  keywords: [
    "aircraft spare parts supplier",
    "gas turbine spare parts",
    "turbine parts sourcing",
    "aviation test equipment supplier",
    "instrumentation and controls sourcing",
    "aircraft parts RFQ",
  ],
});

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Submit Part Number or BOM",
    desc: "Share exact part numbers, NSN/CAGE references, equipment model, and required quantity via email or our RFQ form.",
    icon: FileSearch,
  },
  {
    step: "02",
    title: "Technical & Source Verification",
    desc: "Our desk verifies drawing revisions, acceptable condition options, and traceability documentation requirements.",
    icon: ClipboardCheck,
  },
  {
    step: "03",
    title: "Formal Written Quotation",
    desc: "Receive clear confirmation of availability, quoted condition, paperwork scope, lead time, and commercial terms.",
    icon: Mail,
  },
  {
    step: "04",
    title: "Export Packing & Dispatch",
    desc: "Approved orders are verified, packaged for industrial transit, and dispatched worldwide from Houston, Texas.",
    icon: Truck,
  },
];

const VALUE_PILLARS = [
  {
    title: "Part-Number Accuracy First",
    desc: "We cross-check dash revisions, equipment applicability, and supersession history before issuing a quote so receiving inspection matches your order.",
    icon: CheckCircle2,
  },
  {
    title: "Transparent Documentation Scope",
    desc: "Every written quote states the exact condition and accompanying paperwork offered — no assumed certifications or ambiguous terms.",
    icon: ShieldCheck,
  },
  {
    title: "Consolidated Multi-Category Sourcing",
    desc: "Source hot-section turbine parts, instrumentation, valves, automation controls, bearings, seals, and electrical components through one coordinated B2B desk.",
    icon: Globe2,
  },
  {
    title: "Dedicated AOG & Outage Focus",
    desc: "Urgent aircraft-on-ground and forced-outage inquiries receive priority email routing and direct phone coordination via our Houston team.",
    icon: Clock,
  },
];

const POPULAR_SEARCHES = [
  { label: "Turbine Blade", query: "Turbine Blade" },
  { label: "Avionics", query: "Avionics" },
  { label: "Bearing", query: "Bearing" },
];

const PROCUREMENT_SCENARIOS = [
  {
    title: "AOG & Line Maintenance",
    desc: "Single-line urgent sourcing for grounded aircraft, with priority email routing and direct phone coordination from our Houston desk.",
    icon: Clock,
    href: "/request-a-quote",
  },
  {
    title: "Scheduled MRO & Shop Visits",
    desc: "Engine accessories, avionics, valves, pumps, and consumables consolidated into one multi-line RFQ for heavy checks and shop visits.",
    icon: ClipboardCheck,
    href: "/industries/commercial-aviation-mro",
  },
  {
    title: "Planned Turbine Outages",
    desc: "Long-lead hot gas path hardware quoted early alongside balance-of-plant instrumentation, bearings, seals, and electrical components.",
    icon: Factory,
    href: "/industries/power-generation",
  },
  {
    title: "Legacy & Obsolescence",
    desc: "Discontinued cards, connectors, valves, and rotating hardware researched from superseded references with documented alternates.",
    icon: FileSearch,
    href: "/blog/legacy-parts-obsolescence-sourcing-guide",
  },
];

export default function HomePage() {
  const categories = getFeaturedSiteCategories();
  const brands = getBrands();
  const featuredBrands = [...brands]
    .filter((brand) => brand.name.trim().toLowerCase() !== "various")
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 12);
  const industries = getIndustries();
  const featuredProducts = getFeaturedProducts(8);
  const blogs = getBlogs().slice(0, 3);
  const {
    siteCategoryCount,
    siteCategoryGroupCount,
    brandCount,
    brandGroupCount,
    industryCount,
  } = getCatalogCounts();

  const heroStats = [
    { value: String(siteCategoryCount), label: "Sourcing Categories", icon: Boxes },
    { value: String(brandCount), label: "OEM Brand References", icon: Factory },
    { value: String(industryCount), label: "Industries Served", icon: Globe2 },
    { value: "RFQ", label: "Quotation-Only B2B", icon: ClipboardCheck },
  ];

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="relative isolate overflow-hidden bg-[#061421] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(62rem_36rem_at_80%_12%,rgba(22,92,168,0.55),transparent_66%),radial-gradient(34rem_24rem_at_4%_100%,rgba(247,148,29,0.16),transparent_64%)]" />
        <div className="pointer-events-none absolute inset-0 bg-grid-fade" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent" />
        <div className="pointer-events-none absolute top-24 -right-24 hidden h-[560px] w-[560px] rotate-12 rounded-[4rem] border border-white/[0.05] lg:block" />
        <div className="pointer-events-none absolute top-0 left-1/2 h-full w-px bg-gradient-to-b from-transparent via-white/[0.06] to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20 lg:pb-16">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="inline-flex items-center gap-2 rounded-md border border-accent/30 bg-accent/10 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-accent uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  WP // Global Desk
                </span>
                <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
                  Houston, TX · Quotation-Only B2B Supply
                </span>
              </div>

              <h1 className="mt-6 max-w-4xl font-display text-[2.55rem] leading-[1.02] font-bold tracking-tight text-white sm:text-6xl lg:text-[4.05rem]">
                Precision Aviation,{" "}
                <span className="text-accent">Turbine</span> &amp;{" "}
                <span className="text-transparent [-webkit-text-stroke:1.2px_rgba(255,255,255,0.78)]">
                  Fluid-System
                </span>{" "}
                Spare Parts
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                WirePump connects maintenance, reliability, and procurement
                teams with aircraft spare parts, gas turbine hardware,
                instrumentation, valves, automation controls, electrical
                components, and rotating equipment — strictly quoted to your
                exact specification.
              </p>

              <div className="mt-8 max-w-2xl">
                <HeroSearch />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-slate-500 uppercase">
                  Popular
                </span>
                {POPULAR_SEARCHES.map((term) => (
                  <Link
                    key={term.query}
                    href={`/products?q=${encodeURIComponent(term.query)}`}
                    className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-medium text-slate-300 transition hover:border-accent/50 hover:bg-accent/10 hover:text-white"
                  >
                    {term.label}
                  </Link>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <QuoteButton className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover">
                  <Mail className="h-4 w-4" />
                  Email {SITE_CONFIG.email}
                </QuoteButton>
                <Link
                  href="/request-a-quote"
                  className="group inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.04] px-5 py-3 text-sm font-bold text-white backdrop-blur transition duration-200 hover:border-accent/60 hover:bg-white/10"
                >
                  Submit RFQ Form
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                  Written quotation only
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                  Condition &amp; paperwork confirmed
                </span>
              </div>
            </div>

            {/* Circular turbine ring visual + overlapping AOG desk card */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-sm sm:max-w-md lg:max-w-none">
                <div className="relative mx-auto aspect-square w-full max-w-[420px]">
                  <div className="pointer-events-none absolute inset-0 rounded-full border border-white/10" />
                  <div className="pointer-events-none absolute inset-[7%] rounded-full border border-dashed border-accent/25" />
                  <div className="pointer-events-none absolute inset-[14%] rounded-full border border-white/10" />
                  <div className="pointer-events-none absolute inset-0 rounded-full border-t-2 border-r-2 border-accent/60" />

                  <div className="absolute inset-[16%] overflow-hidden rounded-full border border-white/15 bg-navy-deep shadow-[0_0_90px_-22px_rgba(22,92,168,0.9)]">
                    <Image
                      src="/images/hero-turbine.jpg"
                      alt="Precision aircraft and industrial gas turbine rotor assembly"
                      fill
                      preload
                      sizes="(max-width: 1024px) 70vw, 380px"
                      className="object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/70 via-transparent to-navy-deep/20" />
                  </div>

                  <span className="absolute top-[14%] right-0 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-navy-deep/75 px-2.5 py-1.5 text-[9px] font-bold tracking-[0.12em] text-white uppercase backdrop-blur-md sm:text-[10px]">
                    <span className="h-1 w-1 rounded-full bg-accent" />
                    Gas Turbines
                  </span>
                  <span className="absolute top-[48%] left-0 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-navy-deep/75 px-2.5 py-1.5 text-[9px] font-bold tracking-[0.12em] text-white uppercase backdrop-blur-md sm:text-[10px]">
                    <span className="h-1 w-1 rounded-full bg-accent" />
                    Aircraft Parts
                  </span>
                  <span className="absolute right-[2%] bottom-[22%] inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-navy-deep/75 px-2.5 py-1.5 text-[9px] font-bold tracking-[0.12em] text-white uppercase backdrop-blur-md sm:text-[10px]">
                    <span className="h-1 w-1 rounded-full bg-accent" />
                    Rotating Equipment
                  </span>
                </div>

                <div className="relative z-10 mx-auto -mt-8 w-[94%] rounded-2xl border border-white/10 bg-navy-deep/95 p-4 text-white shadow-[0_32px_70px_-26px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.14em] text-white uppercase">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      </span>
                      AOG &amp; Outage Desk
                    </span>
                    <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[9px] tracking-[0.18em] text-white/60">
                      WP // RFQ-01
                    </span>
                  </div>

                  <p className="mt-3 text-[10px] font-bold tracking-[0.16em] text-accent uppercase">
                    Priority Routing
                  </p>
                  <p className="mt-1.5 text-sm leading-snug font-semibold sm:text-base">
                    Send part numbers or an outage list. We confirm condition,
                    paperwork, availability &amp; lead time in writing.
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-4">
                    <a
                      href={SITE_CONFIG.phoneHref}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 font-mono text-xs font-semibold text-white transition hover:border-accent/40 hover:text-accent"
                    >
                      <Phone className="h-3.5 w-3.5 text-accent" />
                      {SITE_CONFIG.phone}
                    </a>
                    <QuoteButton
                      subject="Urgent AOG / Outage RFQ"
                      className="group inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
                    >
                      Open Quick RFQ
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </QuoteButton>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trust row: sourcing categories, OEM brand references, industries, and quotation-only RFQ */}
          <div className="relative mt-14 grid grid-cols-2 gap-6 border-t border-white/10 pt-7 sm:grid-cols-4 sm:gap-4">
            {heroStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-accent">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-display text-2xl leading-none font-bold text-white">
                      {stat.value}
                    </p>
                    <p className="mt-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
                      {stat.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. PRODUCT CATEGORIES GRID (Boxes with unique images) */}
      <section className="bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow text-accent-strong">Catalog Architecture</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-[2.1rem]">
                Product Categories
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                Showing {categories.length} featured categories from{" "}
                {siteCategoryCount} sourcing categories across{" "}
                {siteCategoryGroupCount} platform groups.
              </p>
            </div>
            <Link
              href="/categories"
              className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-border bg-white px-4 py-2 text-sm font-bold text-navy shadow-soft transition hover:border-primary/40 hover:text-primary sm:self-auto"
            >
              View All Categories
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <CategoryCard key={cat.slug} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED SPARE PARTS (Boxes with icons, NO fixed prices) */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow text-accent-strong">
                Sample Reference Listings
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-[2.1rem]">
                Featured Spare Parts &amp; Components
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                Click Request Quote on any component to confirm current
                availability, condition, documentation, and pricing in writing.
              </p>
            </div>
            <Link
              href="/products"
              className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-border bg-white px-4 py-2 text-sm font-bold text-navy shadow-soft transition hover:border-primary/40 hover:text-primary sm:self-auto"
            >
              Explore Full Catalog
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. BRANDS & MANUFACTURERS */}
      <section className="relative overflow-hidden border-y border-border bg-gradient-to-b from-surface to-surface-alt/70 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow text-accent-strong">
                Manufacturer References
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-[2.1rem]">
                Brands &amp; Turbine Platforms Supported
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                Browse {featuredBrands.length} leading manufacturers from{" "}
                {brandCount} brand references organized into {brandGroupCount}{" "}
                brand groups. Trademarks belong to their respective owners.
              </p>
            </div>
            <Link
              href="/brands"
              className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-border bg-white px-4 py-2 text-sm font-bold text-navy shadow-soft transition hover:border-primary/40 hover:text-primary sm:self-auto"
            >
              Brands Directory
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {featuredBrands.map((brand) => (
              <Link
                key={brand.id}
                href={getBrandFilterHref(brand)}
                className="group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-border/80 bg-white px-3 py-6 text-center shadow-soft transition duration-300 hover:-translate-y-1 hover:border-navy hover:bg-navy hover:text-white hover:shadow-card"
              >
                <span className="absolute inset-x-6 top-0 h-0.5 origin-left scale-x-0 rounded-full bg-accent transition duration-300 group-hover:scale-x-100" />
                <span className="text-[10px] font-semibold tracking-[0.14em] text-accent-strong uppercase">
                  {brand.group}
                </span>
                <span className="mt-1 text-sm leading-snug font-bold tracking-tight text-navy transition group-hover:text-white">
                  {brand.name}
                </span>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-muted transition group-hover:text-accent">
                  View parts
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HOW OUR SOURCING WORKS */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="eyebrow text-accent-strong">Quotation Workflow</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-[2.1rem]">
              Built for Fast, Auditable B2B Procurement
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              From single-line urgent AOG items to planned outage BOM packages,
              every WirePump quote follows a disciplined four-step process.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-card"
                >
                  <span className="pointer-events-none absolute -top-3 -right-1 font-display text-[5.5rem] leading-none font-bold text-navy/[0.055] transition-colors duration-300 group-hover:text-primary/10">
                    {item.step}
                  </span>
                  <div className="relative flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-accent shadow-sm transition duration-300 group-hover:bg-primary group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-primary/70">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="relative mt-5 text-base font-bold text-navy">
                    {item.title}
                  </h3>
                  <p className="relative mt-2 text-[13px] leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. INDUSTRIES WE SERVE */}
      <section className="relative isolate overflow-hidden bg-navy py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(48rem_26rem_at_88%_0%,rgba(22,92,168,0.5),transparent_65%)]" />
        <div className="pointer-events-none absolute inset-0 bg-grid-dark" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow text-accent">Customer Segments</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-[2.1rem]">
                Industries We Serve
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
                Dedicated component sourcing aligned with maintenance standards
                across aviation, energy, marine, and defense sectors.
              </p>
            </div>
            <Link
              href="/industries"
              className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-bold text-accent transition hover:border-accent hover:bg-accent hover:text-navy-deep sm:self-auto"
            >
              All Industries
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((ind) => (
              <Link
                key={ind.id}
                href={`/industries/${ind.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] p-6 backdrop-blur-md transition duration-300 hover:-translate-y-1.5 hover:border-accent/40 hover:bg-white/[0.085] hover:shadow-2xl"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent ring-1 ring-accent/20 transition duration-300 group-hover:bg-accent group-hover:text-navy-deep">
                  <CategoryIcon categoryOrIcon={ind.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-white transition group-hover:text-accent">
                  {ind.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {ind.description}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-bold text-accent">
                  Explore Sector
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6b. PROCUREMENT SCENARIOS */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-9 max-w-2xl">
            <p className="eyebrow text-accent-strong">How Buyers Use WirePump</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-[2.1rem]">
              Procurement Scenarios We Support
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              From a single AOG part to a complete outage bill of materials, the
              same quotation discipline applies.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROCUREMENT_SCENARIOS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex flex-col rounded-2xl border border-border/80 bg-surface/60 p-6 transition duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:bg-white hover:shadow-card"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-accent transition duration-300 group-hover:bg-primary group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-navy transition group-hover:text-primary">
                    {item.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">
                    {item.desc}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                    Learn More
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. QUALITY & SUPPLY ASSURANCE SPLIT */}
      <section className="border-t border-border bg-surface py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-14 lg:px-8">
          <div className="lg:col-span-6">
            <p className="eyebrow text-accent-strong">
              Quality &amp; Documentation
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-[2.1rem]">
              Why Procurement Teams Trust WirePump
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Replacing critical turbine blades, control valves, or avionics
              LRUs leaves zero room for vague quotes. We structure every
              sourcing interaction around verifiable part numbers, honest
              condition statements, and clear release paperwork.
            </p>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {VALUE_PILLARS.map((p) => {
                const Icon = p.icon;
                return (
                  <div
                    key={p.title}
                    className="group rounded-2xl border border-border/80 bg-white p-5 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-card"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition duration-300 group-hover:bg-primary group-hover:text-white">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <h3 className="mt-3.5 text-sm font-bold text-navy">
                      {p.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      {p.desc}
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="mt-7">
              <Link
                href="/quality-compliance"
                className="group inline-flex items-center gap-2 text-sm font-bold text-primary transition hover:text-primary-hover"
              >
                Read Quality &amp; Compliance Overview
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative">
              <div className="absolute -inset-3 -z-10 rounded-[2rem] bg-gradient-to-br from-primary/15 via-transparent to-accent/20 blur-sm" />
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/60 shadow-card">
                <Image
                  src="/images/categories/turbine-components.jpg"
                  alt="Hot-section turbine nozzle vanes and blades prepared for inspection"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition duration-700 hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/50 via-transparent to-transparent" />
                <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-navy-deep/65 px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-white uppercase backdrop-blur-md">
                  <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                  Documentation-First Quoting
                </span>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl bg-gradient-to-br from-navy-deep via-navy to-primary/80 p-5 text-white shadow-card sm:grid-cols-2 sm:p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent ring-1 ring-white/10">
                  <Phone className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[10px] font-bold tracking-[0.16em] text-accent uppercase">
                    Direct Sales Desk
                  </p>
                  <a
                    href={SITE_CONFIG.phoneHref}
                    className="mt-0.5 block font-mono text-sm font-semibold transition hover:text-accent"
                  >
                    {SITE_CONFIG.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent ring-1 ring-white/10">
                  <Mail className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[10px] font-bold tracking-[0.16em] text-accent uppercase">
                    RFQ Email
                  </p>
                  <QuoteButton
                    subject="General Aviation & Turbine Inquiry"
                    className="mt-0.5 block text-left font-mono text-sm font-semibold transition hover:text-accent"
                  >
                    {SITE_CONFIG.email}
                  </QuoteButton>
                </div>
              </div>
              <div className="flex items-center gap-3 border-t border-white/10 pt-4 sm:col-span-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent ring-1 ring-white/10">
                  <Inbox className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[10px] font-bold tracking-[0.16em] text-accent uppercase">
                    General Inquiries
                  </p>
                  <a
                    href={`mailto:${SITE_CONFIG.contactEmail}`}
                    className="mt-0.5 block font-mono text-sm font-semibold transition hover:text-accent"
                  >
                    {SITE_CONFIG.contactEmail}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. LATEST RESOURCES / BLOG */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow text-accent-strong">From the WirePump Blog</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-[2.1rem]">
                Procurement Guides &amp; Technical Insights
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                Practical RFQ, documentation, fluid-system, and outage-planning
                guides written for B2B aviation and turbine buyers.
              </p>
            </div>
            <Link
              href="/blog"
              className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-border bg-white px-4 py-2 text-sm font-bold text-navy shadow-soft transition hover:border-primary/40 hover:text-primary sm:self-auto"
            >
              All Articles
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {blogs.map((post) => (
              <article
                key={post.slug}
                className="group flex flex-col rounded-2xl border border-border/80 bg-surface/60 p-6 transition duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:bg-white hover:shadow-card"
              >
                <div className="flex items-center justify-between gap-3 text-[11px] font-medium text-muted">
                  <span className="rounded-full bg-primary/[0.08] px-2.5 py-1 text-[10px] font-bold tracking-wider text-primary uppercase">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {post.readingMinutes} min read
                  </span>
                </div>
                <h3 className="mt-4 text-lg leading-snug font-bold text-navy transition group-hover:text-primary">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">
                  {post.excerpt}
                </p>
                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-bold text-primary transition group-hover:text-accent-strong"
                >
                  Read Guide
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 9. HOMEPAGE FAQs (Exactly 5) */}
      <div className="border-t border-border bg-surface">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion
            items={HOME_FAQS}
            heading="Frequently Asked Questions"
            subheading="Direct answers for aviation, turbine, and industrial procurement teams."
          />
        </div>
      </div>

      {/* 10. BOTTOM CTA BAND */}
      <section className="relative isolate overflow-hidden border-t border-border bg-[linear-gradient(135deg,#fff8ef_0%,#ffffff_48%,#e8f1fb_100%)] py-16 text-navy sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(38rem_22rem_at_88%_10%,rgba(247,148,29,0.16),transparent_68%),radial-gradient(34rem_20rem_at_6%_100%,rgba(22,92,168,0.14),transparent_68%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(11,34,57,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(11,34,57,0.045)_1px,transparent_1px)] bg-[length:52px_52px] [mask-image:linear-gradient(to_right,#000,transparent_75%)]" />
        <div className="pointer-events-none absolute top-1/2 -left-20 h-56 w-56 -translate-y-1/2 rounded-full border border-accent/20" />
        <div className="pointer-events-none absolute top-1/2 -left-6 h-40 w-40 -translate-y-1/2 rounded-full border border-primary/10" />

        <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-accent-strong">Ready When You Are</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-[2.1rem] sm:leading-tight">
              Need a Quote for a Critical Part Number or Outage List?
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Send your part numbers to{" "}
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="font-semibold text-primary underline decoration-accent/70 underline-offset-4 hover:text-accent-strong"
              >
                {SITE_CONFIG.email}
              </a>{" "}
              or complete our structured B2B RFQ form. Responses confirm
              condition, paperwork, availability, and lead time in writing. For
              general questions, email{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-semibold text-primary underline decoration-accent/70 underline-offset-4 hover:text-accent-strong"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              .
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <QuoteButton className="group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover">
              Request a Quote
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </QuoteButton>
            <Link
              href="/contact"
              className="rounded-xl border border-navy/15 bg-white px-6 py-3.5 text-sm font-semibold text-navy shadow-soft transition hover:border-primary/40 hover:text-primary"
            >
              Contact Sales Team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
