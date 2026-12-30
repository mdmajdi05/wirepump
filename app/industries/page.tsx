import Link from "next/link";
import {
  ArrowRight,
  Clock,
  FileCheck2,
  Globe2,
} from "lucide-react";
import { getIndustriesAsync } from "@/lib/catalog-service";
import { INDUSTRIES_FAQS } from "@/lib/faqs";
import { buildDirectorySchema, createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import Breadcrumbs from "@/components/Breadcrumbs";
import CategoryIcon from "@/components/CategoryIcon";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import QuoteButton from "@/components/QuoteButton";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  title: "Industries We Serve | Aviation & Energy Supply",
  description:
    "WirePump supports power generation, oil & gas, marine & offshore, commercial aviation MRO, helicopter & rotorcraft, business aviation, government & defense supply, and industrial mechanical drive teams.",
  path: "/industries",
});

const SECTOR_PRIORITIES = [
  {
    title: "Documentation & Release Criteria",
    desc: "Aviation MRO teams and defense procurement offices often require specific release certificates, traceability records, or NSN/CAGE matching. Industrial and marine buyers focus on material, coating, and hazardous-area specifications. Every RFQ captures the applicable requirement before quoting.",
    icon: FileCheck2,
  },
  {
    title: "Outage, AOG & Shutdown Timing",
    desc: "Aircraft-on-ground events, planned gas turbine inspections, and offshore dry-dock windows each have different lead-time profiles. Flagging target on-site dates and separating firm lines from contingency items helps our desk sequence verification and sourcing correctly.",
    icon: Clock,
  },
  {
    title: "Export, Freight & Receiving",
    desc: "From Houston, Texas we coordinate domestic deliveries and international export shipments. Packing method, Incoterms, commercial documents, and freight-forwarder handoff are confirmed on each written quotation for your receiving dock, port, or offshore logistics contact.",
    icon: Globe2,
  },
];

export default async function IndustriesPage() {
  const industries = await getIndustriesAsync();

  return (
    <>
      <JsonLd
        data={buildDirectorySchema({
          name: "Industries We Serve",
          description: `WirePump supplies quotation-based aviation and turbine spare parts across ${industries.length} industry sectors.`,
          path: "/industries",
          items: industries.map((industry) => ({
            name: industry.name,
            url: `${SITE_CONFIG.url}/industries/${industry.slug}`,
            description: industry.description,
          })),
        })}
      />
      <section className="page-hero py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Industries", path: "/industries" },
            ]}
          />
          <p className="eyebrow text-accent">Sector-Focused Sourcing</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Industries We Serve
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
            Targeted spare parts sourcing built around the documentation,
            schedule, and reliability standards of {industries.length} core B2B
            sectors — from power generation, oil &amp; gas, and marine
            operations to commercial, helicopter, business, defense, and
            industrial mechanical drive teams.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <QuoteButton
              subject="Sector Spare Parts RFQ"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
            >
              Start a Sector RFQ
              <ArrowRight className="h-3.5 w-3.5" />
            </QuoteButton>
            <Link
              href="/request-a-quote"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-white/10"
            >
              Open RFQ Form
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="eyebrow text-accent-strong">
              {industries.length} Core Sectors
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Explore Sector Requirements
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Each sector page covers typical component groups, sourcing
              capabilities, and dedicated FAQs for that operating environment.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {industries.map((ind) => (
              <Link
                key={ind.id}
                href={`/industries/${ind.slug}`}
                className="group flex flex-col rounded-2xl border border-border/80 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-accent transition group-hover:bg-primary group-hover:text-white">
                    <CategoryIcon categoryOrIcon={ind.icon} className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg leading-snug font-bold text-navy group-hover:text-primary">
                    {ind.name}
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {ind.description}
                </p>

                {ind.rfqNote && (
                  <p className="mt-4 rounded-xl border border-accent/25 bg-accent-soft/50 px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                    <span className="font-bold text-navy">RFQ focus: </span>
                    {ind.rfqNote}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {ind.keyParts.map((part) => (
                    <span
                      key={part}
                      className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-ink"
                    >
                      {part}
                    </span>
                  ))}
                </div>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-bold text-primary group-hover:text-accent-strong">
                  Explore {ind.name}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sector priorities */}
      <section className="border-t border-border bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-accent-strong">Common Across Sectors</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              How Our RFQ Workflow Adapts to Your Sector
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              While the quotation-only model stays consistent, the details we
              verify change with the operating environment and quality system.
            </p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {SECTOR_PRIORITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border/80 bg-surface/60 p-6 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-white"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-accent">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-navy">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border/80 bg-gradient-to-br from-navy-deep via-navy to-primary/80 p-6 text-white shadow-card sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-bold">
                Not Sure Which Sector Fits Your Requirement?
              </h3>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-300">
                Send the equipment model, part numbers, and operating context to{" "}
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="font-mono font-semibold text-accent hover:text-white"
                >
                  {SITE_CONFIG.email}
                </a>{" "}
                and our desk will route the RFQ appropriately. General questions
                can be sent to{" "}
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="font-mono font-semibold text-accent hover:text-white"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
                .
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition hover:bg-accent-hover"
            >
              Contact the Desk
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <div className="border-t border-border bg-surface">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion items={INDUSTRIES_FAQS} />
        </div>
      </div>
    </>
  );
}
