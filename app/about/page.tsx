import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  Globe2,
  Inbox,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { getCatalogCountsAsync } from "@/lib/catalog-service";
import { ABOUT_FAQS } from "@/lib/faqs";
import { buildWebPageSchema, createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import QuoteButton from "@/components/QuoteButton";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  title: "About WirePump | Aviation & Turbine Parts Supply",
  description:
    "Learn about WirePump, a Houston-based B2B quotation supplier for aircraft spare parts, turbine components, instrumentation, valves, controls, and test equipment.",
  path: "/about",
});

const CAPABILITIES = [
  {
    title: "Turbine Parts & Hot Gas Path",
    desc: "Hot gas path blades and nozzles, combustion liners, transition pieces, compressor components, casings, seals, and auxiliary turbine hardware for heavy-duty and aero-derivative gas turbines.",
    href: "/categories/turbine-parts",
  },
  {
    title: "Aircraft Spare Parts",
    desc: "Aircraft spare parts, airframe and engine accessories, consumables, avionics and electrical components, and test equipment for commercial, regional, and business aviation maintenance.",
    href: "/categories/aircraft-spare-parts",
  },
  {
    title: "Instrumentation, Valves & Controls",
    desc: "Vibration probes, pressure and temperature transmitters, valves and actuators, automation controls, PLCs, and protection systems for turbine and plant operations.",
    href: "/categories/instrumentation",
  },
  {
    title: "Mechanical Power & Fluid Systems",
    desc: "Bearings, gearboxes, couplings, seals and filters, piping and fittings, plus fuel, lube oil, and hydraulic pumps for rotating equipment and balance-of-plant systems.",
    href: "/categories/mechanical-transmission-bearings",
  },
];

const LIFECYCLE = [
  {
    step: "01",
    title: "Inquiry & Scope",
    desc: "Send part numbers, equipment details, quantities, and documentation requirements by email or our online RFQ form.",
  },
  {
    step: "02",
    title: "Verification & Research",
    desc: "Our desk checks dash revisions, cross-references, acceptable condition options, and the documentation that can actually be supported.",
  },
  {
    step: "03",
    title: "Written Quotation",
    desc: "You receive a clear, line-item quotation covering condition, paperwork scope, lead-time estimate, and commercial terms — with no obligation.",
  },
  {
    step: "04",
    title: "Order & Dispatch",
    desc: "After PO acceptance, items are verified against the order, packed for industrial or export transit, and dispatched from Houston, Texas.",
  },
  {
    step: "05",
    title: "Delivery Support",
    desc: "We coordinate tracking, commercial documents, and freight handoff so your receiving team has what it needs when the shipment arrives.",
  },
];

const WE_DO = [
  "Operate strictly as an independent, quotation-based B2B sourcing partner.",
  "Verify part numbers, dash revisions, NSN, and CAGE references before quoting.",
  "State condition and available documentation transparently in writing on every quote.",
  "Support single-line AOG requests and consolidated multi-category BOM packages.",
  "Coordinate protective packaging and export documentation from Houston, TX.",
];

const WE_DONT = [
  "Sell through an online checkout cart or publish fixed, unattended prices.",
  "Fabricate certifications, traceability claims, or test records.",
  "Claim unauthorized OEM distributorships or partnerships.",
  "Publish guessed specifications as confirmed engineering data.",
  "Guarantee stock or delivery dates before supply is verified.",
];

export default async function AboutPage() {
  const { siteCategoryCount, brandCount, brandGroupCount, industryCount } =
    await getCatalogCountsAsync();

  const stats = [
    { value: String(siteCategoryCount), label: "Sourcing Categories", icon: Boxes },
    { value: String(brandCount), label: "OEM Brand References", icon: Factory },
    { value: String(industryCount), label: "Industries Served", icon: Globe2 },
    { value: "RFQ", label: "Quotation-Only B2B Model", icon: ClipboardCheck },
  ];

  return (
    <>
      <JsonLd
        data={buildWebPageSchema({
          type: "AboutPage",
          name: "About WirePump | Aviation & Turbine Parts Supply",
          description:
            "Learn about WirePump, a Houston-based B2B quotation supplier for aircraft spare parts, turbine components, instrumentation, valves, controls, and test equipment.",
          path: "/about",
        })}
      />
      <section className="page-hero py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "About Us", path: "/about" },
            ]}
          />
          <p className="eyebrow text-accent">Houston, Texas · Global B2B Desk</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
            About WirePump
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
            An independent, quotation-based B2B sourcing partner serving
            aviation maintenance, power generation, oil &amp; gas, marine &amp;
            offshore, helicopter &amp; rotorcraft, business aviation,
            industrial manufacturing, and defense supply teams from Houston,
            Texas.
          </p>

          <div className="mt-8 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 shadow-2xl backdrop-blur-xl sm:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="bg-navy-deep/80 px-4 py-4 sm:px-5 sm:py-5"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0 text-accent" />
                    <p className="font-display text-2xl leading-none font-bold text-white">
                      {stat.value}
                    </p>
                  </div>
                  <p className="mt-2 text-[11px] font-medium tracking-wide text-slate-300">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-5 text-sm leading-relaxed text-ink lg:col-span-7">
            <div>
              <p className="eyebrow text-accent-strong">Who We Are</p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                Focused on Accurate, Transparent B2B Sourcing
              </h2>
            </div>
            <p>
              WirePump was built around a straightforward principle: aviation
              and gas turbine buyers do not benefit from vague e-commerce
              listings or guessed specifications. High-criticality components
              such as turbine blades, control valves, fuel pumps, and avionics
              LRUs require exact part-number verification, clear condition
              definitions, and confirmed release documentation prior to
              purchase order release.
            </p>
            <p>
              Rather than operating an online shopping cart with static prices,
              our Houston sales desk processes every inquiry through a structured
              RFQ workflow. Whether you are sourcing a single urgent component
              during an aircraft-on-ground event or consolidating a multi-line
              bill of materials for a scheduled turbine inspection, our team
              provides written clarity on availability, paperwork, and lead
              time.
            </p>
            <p>
              Our catalog spans {siteCategoryCount} sourcing categories,{" "}
              {brandCount} OEM brand references organized into{" "}
              {brandGroupCount} brand groups, and {industryCount} industry
              sectors. OEM brand names appear solely for part identification and
              buyer search convenience; WirePump does not claim unauthorized OEM
              partnerships or fabricated certifications.
            </p>

            <h3 className="pt-2 text-lg font-semibold text-navy">
              Core Principles
            </h3>
            <ul className="space-y-2.5">
              {[
                "Written confirmation of exact part number, condition, and documentation before order.",
                "No fabricated technical specifications, ratings, or certification claims.",
                "Responsive communication for both routine BOM lists and urgent AOG requests.",
                "Export-ready coordination from Houston, TX to global destinations.",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/60 shadow-card">
              <Image
                src="/images/categories/aircraft-engine-parts.jpg"
                alt="Precision aircraft engine compressor blades and rotor rings"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/45 via-transparent to-transparent" />
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-deep via-navy to-primary/80 p-6 text-white shadow-card">
              <div className="pointer-events-none absolute -top-16 -right-12 h-40 w-40 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -top-8 -right-4 h-28 w-28 rounded-full border border-white/[0.07]" />
              <h3 className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-accent uppercase">
                <span className="h-px w-4 bg-accent" />
                Corporate Contact
              </h3>
              <ul className="relative mt-5 space-y-3.5 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{SITE_CONFIG.address.full}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-accent" />
                  <a
                    href={SITE_CONFIG.phoneHref}
                    className="font-mono font-semibold transition hover:text-accent"
                  >
                    {SITE_CONFIG.phone}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <span className="block font-mono text-xs">
                      {SITE_CONFIG.email}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Sales &amp; RFQ desk
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <Inbox className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <a
                      href={`mailto:${SITE_CONFIG.contactEmail}`}
                      className="block font-mono text-xs transition hover:text-accent"
                    >
                      {SITE_CONFIG.contactEmail}
                    </a>
                    <span className="text-[11px] text-slate-400">
                      General inquiries
                    </span>
                  </div>
                </li>
              </ul>
              <div className="relative mt-6 flex flex-wrap gap-2.5">
                <QuoteButton className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-primary-hover">
                  Request a Quote
                  <ArrowRight className="h-3.5 w-3.5" />
                </QuoteButton>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-white/10"
                >
                  Contact Page
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What We Source */}
      <section className="border-t border-border bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-accent-strong">Sourcing Coverage</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              What We Source
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Our catalog spans propulsion hardware, turbine hot-section
              components, fluid systems, electrical and avionics components,
              rotating equipment, test equipment, and monitoring
              instrumentation — handled through one coordinated B2B desk.
            </p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {CAPABILITIES.map((cap) => (
              <Link
                key={cap.title}
                href={cap.href}
                className="group flex flex-col rounded-2xl border border-border/80 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-card"
              >
                <h3 className="text-base font-bold text-navy transition group-hover:text-primary">
                  {cap.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                  {cap.desc}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary transition group-hover:text-accent-strong">
                  Explore Category
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Engagement Lifecycle */}
      <section className="border-t border-border bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-accent-strong">How We Work</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              From First Inquiry to Final Delivery
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Every customer receives the same disciplined five-stage process,
              whether the request is one AOG line item or a multi-category
              outage package.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {LIFECYCLE.map((item) => (
              <div
                key={item.step}
                className="relative overflow-hidden rounded-2xl border border-border/80 bg-surface/60 p-5 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:bg-white hover:shadow-soft"
              >
                <span className="pointer-events-none absolute -top-2 -right-1 font-display text-5xl leading-none font-bold text-navy/[0.06]">
                  {item.step}
                </span>
                <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-primary/70">
                  STAGE {item.step}
                </span>
                <h3 className="mt-2.5 text-sm font-bold text-navy">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What we do / don't do */}
      <section className="border-t border-border bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-primary/20 bg-white p-6 shadow-soft">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <h2 className="text-lg font-bold text-navy">
                  What WirePump Does
                </h2>
              </div>
              <ul className="mt-5 space-y-3 text-sm text-ink">
                {WE_DO.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-strong">
                  <XCircle className="h-5 w-5" />
                </span>
                <h2 className="text-lg font-bold text-navy">
                  What WirePump Does Not Do
                </h2>
              </div>
              <ul className="mt-5 space-y-3 text-sm text-ink">
                {WE_DONT.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent-strong" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div className="border-t border-border bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion items={ABOUT_FAQS} />
        </div>
      </div>
    </>
  );
}
