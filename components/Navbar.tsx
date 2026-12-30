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
  HelpCircle,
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

const PRODUCT_QUICK_LINKS = [
  { label: "Search catalog", href: "/products", description: "Filter by PN, NSN, or brand", icon: Search },
  { label: "All categories", href: "/categories", description: "Browse sourcing families", icon: Layers },
  { label: "Brands directory", href: "/brands", description: "OEM manufacturer references", icon: Boxes },
  { label: "Quality & docs", href: "/quality-compliance", description: "Condition & release certs", icon: ShieldCheck },
  { label: "Request a quote", href: "/request-a-quote", description: "Single line or Excel BOM", icon: FileText },
  { label: "Procurement FAQ", href: "/faq", description: "Common sourcing answers", icon: HelpCircle },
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
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_-24px_rgba(15,23,42,0.22)]"
    >
      <div className="grid grid-cols-12">
        {/* Clean light-grey intro panel */}
        <div className="col-span-4 flex flex-col justify-between border-r border-slate-200 bg-[#f6f7f9] p-6">
          <div>
            <p className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Quotation-only B2B
            </p>
            <h3 className="mt-4 font-display text-xl leading-snug font-medium tracking-tight text-navy-deep">
              Find parts by number, NSN, or brand
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Search indexed references or send your BOM list to receive a
              formal written quotation.
            </p>
          </div>
          <div className="mt-6 space-y-2">
            <Link
              href="/products"
              onClick={onNavigate}
              className="flex items-center justify-between rounded-lg bg-accent px-3.5 py-2.5 text-xs font-medium text-navy-deep transition-colors hover:bg-accent-hover"
            >
              Browse full catalog
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
            <Link
              href="/request-a-quote"
              onClick={onNavigate}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
            >
              Submit an RFQ
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        </div>

        {/* Clean 2-column links area (no hardcoded platform list) */}
        <div className="col-span-8 grid grid-cols-2 gap-6 p-6">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Component families
            </p>
            <div className="mt-3 grid gap-1">
              {PRODUCT_CATEGORY_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onNavigate}
                    className="group flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-[#f4f5f7]"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors group-hover:border-primary/30 group-hover:text-primary">
                      <Icon className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] leading-tight font-medium text-navy-deep transition-colors group-hover:text-primary">
                        {link.label}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                        {link.description}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">
              Catalog &amp; support
            </p>
            <div className="mt-3 grid gap-1">
              {PRODUCT_QUICK_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onNavigate}
                    className="group flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-[#f4f5f7]"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors group-hover:border-primary/30 group-hover:text-primary">
                      <Icon className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] leading-tight font-medium text-navy-deep transition-colors group-hover:text-primary">
                        {link.label}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                        {link.description}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Quiet bottom bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-[#f6f7f9] px-6 py-3 text-xs">
        <p className="text-slate-600">
          Need a part not listed online? Send the part number, NSN, or OEM reference.
        </p>
        <div className="flex items-center gap-4 font-medium text-navy-deep">
          <a
            href={SITE_CONFIG.phoneHref}
            onClick={onNavigate}
            className="inline-flex items-center gap-1.5 font-mono transition-colors hover:text-primary"
          >
            <Phone className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.75} />
            {SITE_CONFIG.phone}
          </a>
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              dispatch(openQuoteModal());
            }}
            className="inline-flex items-center gap-1.5 text-primary transition-colors hover:text-navy-deep"
          >
            <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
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
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-[13px] font-medium text-navy-deep transition-colors hover:bg-accent-hover"
          >
            Request a quote
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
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
