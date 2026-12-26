"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDispatch } from "react-redux";
import {
  Activity,
  ArrowRight,
  Boxes,
  ChevronDown,
  Cog,
  FileText,
  Flame,
  Inbox,
  Layers,
  Mail,
  MapPin,
  Menu,
  Phone,
  Plane,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { MAIN_NAV, SITE_CONFIG } from "@/lib/site-config";
import { openQuoteModal } from "@/lib/store";

const PRODUCT_CATEGORY_LINKS = [
  {
    label: "Turbine Parts",
    description: "Hot gas path, controls & balance-of-plant",
    href: "/categories/turbine-parts",
    icon: Flame,
  },
  {
    label: "Aircraft Spare Parts",
    description: "Airframe, engine & avionics components",
    href: "/categories/aircraft-spare-parts",
    icon: Plane,
  },
  {
    label: "Instrumentation",
    description: "Sensors, transmitters & monitoring",
    href: "/categories/instrumentation",
    icon: Activity,
  },
  {
    label: "Valves & Actuators",
    description: "Flow control, solenoids & positioners",
    href: "/categories/valves-actuators",
    icon: SlidersHorizontal,
  },
  {
    label: "Mechanical Power Transmission",
    description: "Bearings, seals, couplings & gear units",
    href: "/categories/mechanical-transmission-bearings",
    icon: Cog,
  },
  {
    label: "Electrical & Motors",
    description: "Motors, breakers & power distribution",
    href: "/categories/electrical-motors",
    icon: Zap,
  },
];

const PRODUCT_PLATFORM_LINKS = [
  { label: "LM2500 Gas Turbine", href: "/categories/lm2500" },
  { label: "LM6000 Gas Turbine", href: "/categories/lm6000" },
  { label: "GE Frame 7EA", href: "/categories/ge-frame-7ea" },
  { label: "Siemens SGT", href: "/categories/siemens" },
  { label: "PT6A Turboprop", href: "/categories/pt6a" },
  { label: "CFM56 Turbofan", href: "/categories/cfm56" },
];

const PRODUCT_QUICK_LINKS = [
  { label: "Search Full Catalog", href: "/products", icon: Search },
  { label: "Request a Quote", href: "/request-a-quote", icon: FileText },
  { label: "Brands Directory", href: "/brands", icon: Boxes },
  { label: "All Categories", href: "/categories", icon: Layers },
  { label: "Quality & Documentation", href: "/quality-compliance", icon: ShieldCheck },
  { label: "Procurement FAQ", href: "/faq", icon: Sparkles },
];

function ProductsBannerMenu({
  onNavigate,
  id = "products-mega-menu",
}: {
  onNavigate?: () => void;
  id?: string;
}) {
  const dispatch = useDispatch();
  return (
    <div
      id={id}
      className="overflow-hidden rounded-2xl border border-border/80 bg-white shadow-[0_34px_80px_-28px_rgba(6,22,40,0.55)]"
    >
      <div className="grid grid-cols-12">
        {/* Visual banner panel */}
        <div className="relative col-span-4 isolate overflow-hidden bg-navy-deep p-5 text-white">
          <Image
            src="/images/hero-turbine.jpg"
            alt=""
            fill
            sizes="320px"
            className="object-cover object-center opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-navy-deep via-navy-deep/95 to-primary/60" />
          <div className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -top-6 -right-6 h-24 w-24 rounded-full border border-accent/25" />
          <div className="pointer-events-none absolute inset-0 bg-grid-fade opacity-60" />

          <div className="relative flex h-full flex-col">
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[9px] font-bold tracking-[0.16em] text-accent uppercase backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Quotation-Only Catalog
            </p>
            <h3 className="mt-3 font-display text-lg leading-tight font-bold tracking-tight">
              Find the right part by number, NSN or OEM brand.
            </h3>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-300">
              Search thousands of indexed references or send a BOM for a
              written B2B quotation.
            </p>
            <div className="mt-auto space-y-2 pt-5">
              <Link
                href="/products"
                onClick={onNavigate}
                className="group flex items-center justify-between rounded-xl bg-accent px-3.5 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition hover:bg-accent-hover"
              >
                Browse Full Catalog
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/request-a-quote"
                onClick={onNavigate}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-3.5 py-2.5 text-xs font-semibold text-white backdrop-blur transition hover:border-accent/60 hover:bg-white/10"
              >
                Submit an RFQ
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Links area */}
        <div className="col-span-8 grid gap-5 p-5 sm:grid-cols-2">
          <div>
            <p className="text-[10px] font-bold tracking-[0.16em] text-muted uppercase">
              Shop by Component Family
            </p>
            <div className="mt-2.5 grid gap-1">
              {PRODUCT_CATEGORY_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onNavigate}
                    className="group flex items-start gap-2.5 rounded-xl px-2 py-1.5 transition hover:bg-surface"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/[0.08] text-primary transition group-hover:bg-navy group-hover:text-accent">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12px] leading-tight font-bold text-navy transition group-hover:text-primary">
                        {link.label}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-muted">
                        {link.description}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <p className="text-[10px] font-bold tracking-[0.16em] text-muted uppercase">
                Turbine &amp; Aircraft Platforms
              </p>
              <ul className="mt-2.5 grid gap-0.5">
                {PRODUCT_PLATFORM_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={onNavigate}
                      className="group flex items-center justify-between rounded-lg px-2 py-1.5 text-[12px] font-semibold text-ink transition hover:bg-surface hover:text-primary"
                    >
                      {link.label}
                      <ArrowRight className="h-3 w-3 text-muted/50 transition group-hover:translate-x-0.5 group-hover:text-accent" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-border/70 pt-4">
              <p className="text-[10px] font-bold tracking-[0.16em] text-muted uppercase">
                Quick Actions
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1">
                {PRODUCT_QUICK_LINKS.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={onNavigate}
                      className="group flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-ink transition hover:bg-primary/[0.06] hover:text-primary"
                    >
                      <Icon className="h-3 w-3 text-primary/70 transition group-hover:text-accent-strong" />
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-surface/70 px-5 py-2.5 text-[11px]">
        <p className="flex items-center gap-1.5 text-muted">
          <Sparkles className="h-3.5 w-3.5 text-accent-strong" />
          Need a part not shown? Send the part number, NSN or OEM reference.
        </p>
        <div className="flex items-center gap-3 font-semibold text-primary">
          <a
            href={SITE_CONFIG.phoneHref}
            onClick={onNavigate}
            className="inline-flex items-center gap-1 transition hover:text-accent-strong"
          >
            <Phone className="h-3 w-3 text-accent" />
            {SITE_CONFIG.phone}
          </a>
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              dispatch(openQuoteModal());
            }}
            className="inline-flex items-center gap-1 transition hover:text-accent-strong"
          >
            <Mail className="h-3 w-3 text-accent" />
            Quick RFQ
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const productsRef = useRef<HTMLDivElement | null>(null);
  const [lastPathname, setLastPathname] = useState(pathname);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setProductsOpen(false);
    setMobileOpen(false);
    setMobileProductsOpen(false);
  }

  useEffect(() => {
    if (!productsOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (
        productsRef.current &&
        !productsRef.current.contains(event.target as Node)
      ) {
        setProductsOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setProductsOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [productsOpen]);

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border/70 bg-white/90 shadow-[0_10px_34px_-26px_rgba(6,22,40,0.45)] backdrop-blur-xl">
      {/* Top utility bar */}
      <div className="relative overflow-hidden bg-navy-deep text-[12px] text-slate-300">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_10rem_at_18%_0%,rgba(22,92,168,0.55),transparent_70%)]" />
        <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={SITE_CONFIG.phoneHref}
              className="inline-flex items-center gap-1.5 font-medium tracking-wide transition hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 text-accent" />
              <span>{SITE_CONFIG.phone}</span>
            </a>
            <span className="hidden h-3 w-px bg-white/15 sm:block" />
            <button
              type="button"
              onClick={() => dispatch(openQuoteModal())}
              className="inline-flex items-center gap-1.5 transition hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 text-accent" />
              <span>{SITE_CONFIG.email}</span>
            </button>
            <span className="hidden h-3 w-px bg-white/15 md:block" />
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="hidden items-center gap-1.5 transition hover:text-white md:inline-flex"
              title="General inquiries"
            >
              <Inbox className="h-3.5 w-3.5 text-accent" />
              <span>{SITE_CONFIG.contactEmail}</span>
            </a>
          </div>
          <div className="hidden items-center gap-2 text-slate-300 md:flex">
            <MapPin className="h-3.5 w-3.5 text-accent" />
            <span>Houston, TX 77065, USA</span>
            <span className="mx-1 h-3 w-px bg-white/20" />
            <span className="text-slate-400">Quotation-Based B2B Supply</span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-[80px] lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center"
          aria-label="WirePump Aviation & Turbine Supply — Home"
        >
          <Image
            src="/images/wirepump-logo.png"
            alt="WirePump Aviation & Turbine Supply"
            width={2079}
            height={687}
            preload
            sizes="200px"
            className="h-11 w-auto sm:h-12 lg:h-14"
          />
        </Link>

        {/* Desktop Nav with Products mega menu */}
        <div
          ref={productsRef}
          className="relative hidden lg:block"
          onMouseLeave={() => setProductsOpen(false)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) {
              setProductsOpen(false);
            }
          }}
        >
          <nav
            aria-label="Main navigation"
            className="flex items-center gap-0.5"
          >
            {MAIN_NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              if (item.href === "/products") {
                return (
                  <div
                    key={item.href}
                    className={`relative flex items-center rounded-lg transition duration-200 ${
                      active || productsOpen
                        ? "bg-primary/[0.08] text-primary"
                        : "text-ink/80 hover:bg-navy/[0.045] hover:text-navy"
                    }`}
                    onMouseEnter={() => setProductsOpen(true)}
                  >
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      aria-expanded={productsOpen}
                      aria-controls="products-mega-menu"
                      className="py-2 pr-0.5 pl-3 text-[13px] font-semibold"
                    >
                      {item.label}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setProductsOpen((v) => !v)}
                      aria-label="Toggle products menu"
                      aria-expanded={productsOpen}
                      aria-controls="products-mega-menu"
                      className="py-2 pr-2.5 pl-1"
                    >
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          productsOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {active && (
                      <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent" />
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-lg px-3 py-2 text-[13px] font-semibold transition duration-200 ${
                    active
                      ? "bg-primary/[0.08] text-primary"
                      : "text-ink/80 hover:bg-navy/[0.045] hover:text-navy"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent" />
                  )}
                </Link>
              );
            })}
          </nav>

          {productsOpen && (
            <div className="absolute top-full left-1/2 z-50 w-[min(860px,calc(100vw-2.5rem))] -translate-x-1/2 pt-3">
              <div className="pop-in">
                <ProductsBannerMenu onNavigate={() => setProductsOpen(false)} />
              </div>
            </div>
          )}
        </div>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => dispatch(openQuoteModal())}
            className="group inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-[13px] font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
          >
            Request a Quote
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-xl border border-border bg-white p-2.5 text-navy shadow-sm transition hover:border-primary/40 hover:text-primary lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="max-h-[calc(100dvh-7rem)] overflow-y-auto border-t border-border bg-white/95 shadow-xl backdrop-blur-xl lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {MAIN_NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              if (item.href === "/products") {
                return (
                  <div key={item.href} className="rounded-xl">
                    <div
                      className={`flex items-center justify-between rounded-xl transition ${
                        active ? "bg-primary/[0.08] text-primary" : "text-ink"
                      }`}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className="flex flex-1 items-center justify-between px-3.5 py-3 text-sm font-semibold"
                      >
                        {item.label}
                        <ArrowRight
                          className={`h-4 w-4 ${
                            active ? "text-accent" : "text-muted/50"
                          }`}
                        />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileProductsOpen((v) => !v)}
                        aria-label="Toggle products submenu"
                        aria-expanded={mobileProductsOpen}
                        aria-controls="mobile-products-submenu"
                        className="mr-1.5 rounded-lg p-2 text-current/70 transition hover:bg-navy/[0.06]"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            mobileProductsOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                    {mobileProductsOpen && (
                      <div
                        id="mobile-products-submenu"
                        className="mt-1 space-y-3 rounded-xl border border-border/80 bg-surface/70 p-3.5"
                      >
                        <div className="grid gap-1.5 sm:grid-cols-2">
                          {PRODUCT_CATEGORY_LINKS.map((link) => {
                            const Icon = link.icon;
                            return (
                              <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-2.5 rounded-lg bg-white px-2.5 py-2 text-xs font-semibold text-navy shadow-soft transition hover:text-primary"
                              >
                                <Icon className="h-3.5 w-3.5 text-accent-strong" />
                                {link.label}
                              </Link>
                            );
                          })}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {PRODUCT_PLATFORM_LINKS.map((link) => (
                            <Link
                              key={link.href}
                              href={link.href}
                              onClick={() => setMobileOpen(false)}
                              className="rounded-full border border-border bg-white px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:border-primary/40 hover:text-primary"
                            >
                              {link.label}
                            </Link>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-3 border-t border-border/70 pt-2.5 text-[11px] font-semibold text-primary">
                          <Link
                            href="/products"
                            onClick={() => setMobileOpen(false)}
                            className="inline-flex items-center gap-1"
                          >
                            <Search className="h-3 w-3 text-accent" />
                            Full Catalog
                          </Link>
                          <Link
                            href="/request-a-quote"
                            onClick={() => setMobileOpen(false)}
                            className="inline-flex items-center gap-1"
                          >
                            <FileText className="h-3 w-3 text-accent" />
                            Request a Quote
                          </Link>
                          <Link
                            href="/brands"
                            onClick={() => setMobileOpen(false)}
                            className="inline-flex items-center gap-1"
                          >
                            <Boxes className="h-3 w-3 text-accent" />
                            Brands
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-primary/[0.08] text-primary"
                      : "text-ink hover:bg-surface"
                  }`}
                >
                  {item.label}
                  <ArrowRight
                    className={`h-4 w-4 ${
                      active ? "text-accent" : "text-muted/50"
                    }`}
                  />
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                dispatch(openQuoteModal());
              }}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-center text-sm font-bold text-navy-deep shadow-glow transition hover:bg-accent-hover"
            >
              Request a Quote
              <ArrowRight className="h-4 w-4" />
            </button>
            <div className="mt-3 grid gap-2 rounded-xl border border-border bg-surface p-3.5 text-xs text-ink">
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="flex items-center gap-2 font-medium transition hover:text-primary"
              >
                <Mail className="h-3.5 w-3.5 text-accent" />
                {SITE_CONFIG.email}
              </a>
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="flex items-center gap-2 font-medium transition hover:text-primary"
              >
                <Inbox className="h-3.5 w-3.5 text-accent" />
                {SITE_CONFIG.contactEmail}
              </a>
              <a
                href={SITE_CONFIG.phoneHref}
                className="flex items-center gap-2 font-medium transition hover:text-primary"
              >
                <Phone className="h-3.5 w-3.5 text-accent" />
                {SITE_CONFIG.phone}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
