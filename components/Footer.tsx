import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Inbox, Mail, MapPin, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import type { SiteCategory } from "@/lib/types";
import QuoteButton from "./QuoteButton";

interface FooterProps {
  categories: SiteCategory[];
}

const COMPANY_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/products", label: "Products Catalog" },
  { href: "/brands", label: "Brands & Manufacturers" },
  { href: "/industries", label: "Industries We Serve" },
  { href: "/quality-compliance", label: "Quality & Compliance" },
  { href: "/blog", label: "Blog & Sourcing Guides" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact Us" },
] as const;

function FooterHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-white uppercase">
      <span className="h-px w-4 bg-accent" />
      {children}
    </h3>
  );
}

export default function Footer({ categories }: FooterProps) {
  const year = new Date().getFullYear();
  const hoursMatch = SITE_CONFIG.hours.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  const hoursPrimary = hoursMatch?.[1] ?? SITE_CONFIG.hours;
  const hoursNote = hoursMatch?.[2] ?? "";

  return (
    <footer className="relative overflow-hidden bg-navy-deep text-slate-300">
      <div className="h-1 w-full bg-gradient-to-r from-primary via-accent to-primary" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(48rem_24rem_at_88%_0%,rgba(22,92,168,0.35),transparent_65%)]" />
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-50" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand, contact & hours */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              aria-label="WirePump Aviation & Turbine Supply — Home"
              className="inline-flex items-center rounded-xl bg-white px-4 py-3 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.65)] ring-1 ring-white/10 transition duration-200 hover:-translate-y-0.5"
            >
              <Image
                src="/images/wirepump-logo.png"
                alt="WirePump Aviation & Turbine Supply"
                width={2079}
                height={687}
                sizes="180px"
                className="h-10 w-auto sm:h-11"
              />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-300">
              Independent B2B quotation-based sourcing for aircraft spare parts,
              industrial gas turbine components, instrumentation, valves,
              automation controls, rotating equipment, electrical components,
              and aviation test equipment.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{SITE_CONFIG.address.full}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-accent" />
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="transition hover:text-white"
                >
                  {SITE_CONFIG.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-accent" />
                <QuoteButton
                  className="text-left text-sm text-slate-300 transition hover:text-white"
                  subject="General Aviation & Turbine Inquiry"
                >
                  {SITE_CONFIG.email}
                </QuoteButton>
              </li>
              <li className="flex items-center gap-2.5">
                <Inbox className="h-4 w-4 shrink-0 text-accent" />
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="text-sm text-slate-300 transition hover:text-white"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div className="pt-0.5 text-xs leading-relaxed text-slate-400">
                  <p>{hoursPrimary}</p>
                  {hoursNote && (
                    <p className="mt-0.5 font-medium text-accent">{hoursNote}</p>
                  )}
                </div>
              </li>
            </ul>
          </div>

          {/* Product Categories */}
          <nav aria-label="Footer product categories" className="lg:col-span-3">
            <FooterHeading>Featured Product Categories</FooterHeading>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="group inline-flex items-center gap-2 transition hover:text-accent"
                  >
                    <span className="h-1 w-1 rounded-full bg-white/25 transition group-hover:bg-accent" />
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/categories"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition hover:text-white"
            >
              View all categories
              <ArrowRight className="h-3 w-3" />
            </Link>
          </nav>

          {/* Company */}
          <nav aria-label="Footer company links" className="lg:col-span-2">
            <FooterHeading>Company</FooterHeading>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block transition hover:translate-x-0.5 hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Procurement Desk */}
          <div className="lg:col-span-3">
            <FooterHeading>Procurement Desk</FooterHeading>
            <p className="mt-5 text-sm leading-relaxed text-slate-300">
              Send part numbers or an outage list for a written quotation.
              Availability, condition, release documentation, and pricing are
              confirmed per line — no online checkout or fixed prices.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <QuoteButton
                subject="Request a Quote — WirePump"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-center text-sm font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
              >
                Request a Quote
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </QuoteButton>
              <Link
                href="/request-a-quote"
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-center text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/10"
              >
                Full RFQ Form
              </Link>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/10 pt-4 text-xs text-slate-400">
              <Link href="/sitemap" className="transition hover:text-white">
                HTML Sitemap
              </Link>
              <a href="/sitemap.xml" className="transition hover:text-white">
                XML Sitemap
              </a>
              <a href="/llms.txt" className="transition hover:text-white">
                llms.txt
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar
          Extra padding keeps the text clear of the fixed Chatbot + Contact Us
          widgets on small screens; on large screens right padding provides the
          same clearance horizontally. */}
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 pt-5 pb-36 text-xs text-slate-400 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8 lg:pt-5 lg:pr-72 lg:pb-6">
          <p>
            © {year} {SITE_CONFIG.name}. All rights reserved.
          </p>
          <p className="lg:max-w-xl lg:text-right">
            OEM names and trademarks are used strictly for part identification
            and buyer reference.
          </p>
        </div>
      </div>
    </footer>
  );
}
