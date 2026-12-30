import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Boxes,
  Compass,
  Factory,
  Globe2,
  Mail,
  Phone,
  Search,
  ShieldCheck,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import HeroSearch from "@/components/HeroSearch";
import QuoteButton from "@/components/QuoteButton";

const QUICK_SECTIONS = [
  {
    title: "Products Catalog",
    description:
      "Search aviation and turbine spare parts by part number, NSN, CAGE code, or OEM reference.",
    href: "/products",
    icon: Search,
    iconBg: "from-sky-500 to-blue-600",
    hoverBorder: "hover:border-sky-300",
    tint: "hover:bg-sky-50/60",
    linkColor: "text-sky-600 group-hover:text-sky-700",
  },
  {
    title: "Product Categories",
    description:
      "Browse sourcing categories across gas turbines, aircraft spares, valves, controls, and sensors.",
    href: "/categories",
    icon: Boxes,
    iconBg: "from-indigo-500 to-violet-600",
    hoverBorder: "hover:border-indigo-300",
    tint: "hover:bg-indigo-50/60",
    linkColor: "text-indigo-600 group-hover:text-indigo-700",
  },
  {
    title: "Brands & Manufacturers",
    description:
      "Filter parts by manufacturer references including GE, Pratt & Whitney, Honeywell, ABB, and more.",
    href: "/brands",
    icon: Factory,
    iconBg: "from-amber-400 to-orange-500",
    hoverBorder: "hover:border-amber-300",
    tint: "hover:bg-amber-50/60",
    linkColor: "text-amber-600 group-hover:text-amber-700",
  },
  {
    title: "Industries We Serve",
    description:
      "Explore sourcing support for power generation, oil & gas, marine, aviation MRO, and defense.",
    href: "/industries",
    icon: Globe2,
    iconBg: "from-emerald-500 to-teal-600",
    hoverBorder: "hover:border-emerald-300",
    tint: "hover:bg-emerald-50/60",
    linkColor: "text-emerald-600 group-hover:text-emerald-700",
  },
  {
    title: "Procurement Guides",
    description:
      "Read practical checklists for AOG RFQs, condition codes, release paperwork, and obsolescence.",
    href: "/blog",
    icon: BookOpen,
    iconBg: "from-rose-500 to-pink-600",
    hoverBorder: "hover:border-rose-300",
    tint: "hover:bg-rose-50/60",
    linkColor: "text-rose-600 group-hover:text-rose-700",
  },
  {
    title: "Quality & Compliance",
    description:
      "Review how condition, traceability, and release documentation are confirmed before PO.",
    href: "/quality-compliance",
    icon: ShieldCheck,
    iconBg: "from-cyan-500 to-sky-600",
    hoverBorder: "hover:border-cyan-300",
    tint: "hover:bg-cyan-50/60",
    linkColor: "text-cyan-600 group-hover:text-cyan-700",
  },
];

const POPULAR_LINKS = [
  { label: "Turbine parts", query: "turbine", style: "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100" },
  { label: "Aircraft spares", query: "aircraft", style: "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100" },
  { label: "Valves & actuators", query: "valve", style: "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100" },
  { label: "Bearings & seals", query: "bearing", style: "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100" },
  { label: "Sensors", query: "sensor", style: "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100" },
];

export default function NotFound() {
  return (
    <section className="relative isolate overflow-hidden border-b border-slate-200 bg-gradient-to-br from-[#f0f7ff] via-[#f8f5ff] to-[#fff8ee] text-slate-900">
      {/* Animated colorful ambient orbs */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 animate-pulse rounded-full bg-sky-300/35 blur-3xl" />
      <div
        className="pointer-events-none absolute top-10 -right-24 h-80 w-80 animate-pulse rounded-full bg-amber-300/35 blur-3xl"
        style={{ animationDelay: "1s" }}
      />
      <div
        className="pointer-events-none absolute bottom-12 left-1/3 h-72 w-72 animate-pulse rounded-full bg-violet-300/30 blur-3xl"
        style={{ animationDelay: "2s" }}
      />

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Animated Colorful 404 Centerpiece */}
        <div className="mx-auto max-w-3xl text-center">
          {/* Floating radar emblem + compact animated badge */}
          <div className="relative mx-auto flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
            <span className="absolute inset-0 animate-ping rounded-full bg-gradient-to-r from-sky-400/25 via-indigo-400/25 to-amber-400/25" style={{ animationDuration: "2.6s" }} />
            <span className="absolute inset-2 rounded-full border-2 border-dashed border-sky-400/60 animate-spin" style={{ animationDuration: "18s" }} />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-deep via-primary to-sky-500 text-white shadow-lg sm:h-20 sm:w-20">
              <Compass className="h-8 w-8 animate-spin sm:h-10 sm:w-10" style={{ animationDuration: "8s" }} strokeWidth={1.6} />
            </div>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/90 px-3.5 py-1 text-xs font-semibold text-indigo-700 shadow-sm backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
            </span>
            Signal Lost · Error 404
          </div>

          {/* Animated gradient 404 numeral */}
          <div className="mt-3 flex items-center justify-center gap-2 sm:gap-3" aria-hidden="true">
            <span className="inline-block animate-bounce bg-gradient-to-br from-sky-500 to-blue-700 bg-clip-text font-display text-5xl font-bold text-transparent sm:text-7xl" style={{ animationDuration: "2.2s" }}>
              4
            </span>
            <span className="inline-block animate-bounce bg-gradient-to-br from-violet-500 to-pink-500 bg-clip-text font-display text-5xl font-bold text-transparent sm:text-7xl" style={{ animationDuration: "2.2s", animationDelay: "0.2s" }}>
              0
            </span>
            <span className="inline-block animate-bounce bg-gradient-to-br from-amber-500 to-orange-600 bg-clip-text font-display text-5xl font-bold text-transparent sm:text-7xl" style={{ animationDuration: "2.2s", animationDelay: "0.4s" }}>
              4
            </span>
          </div>

          <h1 className="mt-3 font-display text-[1.9rem] leading-[1.1] font-semibold tracking-[-0.02em] text-navy-deep sm:text-4xl">
            This route went{" "}
            <span className="bg-gradient-to-r from-primary via-violet-600 to-amber-500 bg-clip-text text-transparent">
              off the radar
            </span>
          </h1>

          <p className="mx-auto mt-3.5 max-w-2xl text-[15px] leading-relaxed text-slate-600 sm:text-base">
            The page you requested may have moved or the part slug may have
            changed. Search our catalog below, jump into a section, or send the
            part number straight to our Houston RFQ desk.
          </p>

          {/* Search bar */}
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-white/90 bg-white/75 p-2.5 shadow-[0_20px_50px_-28px_rgba(22,92,168,0.28)] backdrop-blur-xl">
            <HeroSearch variant="light" />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 px-1 pb-1 text-xs">
              <span className="font-medium text-slate-500">Quick searches:</span>
              {POPULAR_LINKS.map((item) => (
                <Link
                  key={item.query}
                  href={`/products?q=${encodeURIComponent(item.query)}`}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${item.style}`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center sm:gap-3">
            <QuoteButton className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-navy-deep shadow-glow transition hover:-translate-y-0.5 hover:bg-accent-hover sm:w-auto">
              <Mail className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              Request a quote
            </QuoteButton>
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              Back to home
            </Link>
          </div>
        </div>

        {/* Colorful Website Sections Grid */}
        <div className="mt-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-primary">
                Explore WirePump
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-navy-deep sm:text-2xl">
                Jump straight to a section
              </h2>
            </div>
            <Link
              href="/sitemap"
              className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm transition hover:bg-sky-50"
            >
              Full sitemap
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {QUICK_SECTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex h-full min-w-0 flex-col rounded-2xl border border-white/90 bg-white/90 p-5 shadow-[0_14px_34px_-24px_rgba(15,23,42,0.2)] backdrop-blur transition duration-200 hover:-translate-y-1 ${item.hoverBorder} ${item.tint}`}
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm transition duration-200 group-hover:scale-105 ${item.iconBg}`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-navy-deep">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                  <span
                    className={`mt-4 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${item.linkColor}`}
                  >
                    Explore section
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" strokeWidth={1.75} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Vibrant Direct Support Banner */}
        <div className="relative mt-10 overflow-hidden rounded-3xl bg-gradient-to-r from-navy-deep via-primary to-sky-600 p-6 text-white shadow-card sm:p-8">
          <div className="pointer-events-none absolute -top-16 -right-12 h-48 w-48 rounded-full bg-accent/25 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-10 h-44 w-44 rounded-full bg-violet-400/25 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Houston Sourcing Desk
              </p>
              <h2 className="mt-1.5 font-display text-xl font-semibold sm:text-2xl">
                Still can&apos;t find the part you need?
              </h2>
              <p className="mt-1 max-w-xl text-sm text-sky-100">
                Even if a part isn&apos;t listed online, our team can verify
                availability, condition, and release paperwork by written quote.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
              <a
                href={SITE_CONFIG.phoneHref}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 font-mono text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20 sm:w-auto"
              >
                <Phone className="h-3.5 w-3.5 text-amber-300" strokeWidth={1.75} />
                {SITE_CONFIG.phone}
              </a>
              <Link
                href="/contact"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-5 py-3 text-xs font-bold text-navy-deep shadow-glow transition hover:bg-accent-hover sm:w-auto"
              >
                Contact desk
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
