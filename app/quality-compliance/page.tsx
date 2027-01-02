import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Globe2,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import { QUALITY_FAQS } from "@/lib/faqs";
import { buildWebPageSchema, createPageMetadata } from "@/lib/seo";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import QuoteButton from "@/components/QuoteButton";

export const metadata = createPageMetadata({
  title: "Quality & Compliance | WirePump Sourcing",
  description:
    "Review WirePump quality assurance practices: part-number verification, transparent condition definitions, release documentation checks, and export packaging standards.",
  path: "/quality-compliance",
});

const PILLARS = [
  {
    title: "Exact Part-Number Verification",
    desc: "Every quote checks dash numbers, modification suffixes, and equipment references against buyer input before pricing is finalized.",
    detail:
      "We compare the requested part number with any cross-references, NSN or CAGE data, and quoted alternatives so receiving inspection can match the paperwork to your order.",
    icon: FileCheck2,
  },
  {
    title: "Documented Condition Definitions",
    desc: "We clearly distinguish factory new, new surplus, overhauled, repaired, and serviceable conditions in writing prior to PO acceptance.",
    detail:
      "The quotation states the condition being offered for each line item. If you request multiple acceptable conditions, we identify which option is quoted so there is no ambiguity.",
    icon: CheckCircle2,
  },
  {
    title: "No Unverified Claims",
    desc: "WirePump never assumes or fabricates certifications, traceability scopes, or OEM authorizations. Exact paperwork available is confirmed per quote.",
    detail:
      "If documentation for a specific part or supply channel is limited, we say so before you order. Buyers can then decide whether the offered scope satisfies their quality system.",
    icon: ShieldCheck,
  },
  {
    title: "Protective Export Packaging",
    desc: "Dispatch checks confirm part counts, port capping or ESD protection as applicable, and crating appropriate for domestic or international transit.",
    detail:
      "Fragile electronics, fluid-handling assemblies, and precision rotating parts are packed with appropriate protection, labeling, and preservation materials for the shipping method.",
    icon: PackageCheck,
  },
];

const VERIFICATION_STEPS = [
  {
    step: "01",
    title: "RFQ Intake & Clarification",
    desc: "We review the requested part numbers, equipment references, quantities, and documentation requirements, then ask targeted questions if anything is ambiguous.",
  },
  {
    step: "02",
    title: "Part-Number & Revision Match",
    desc: "Dash numbers, modification suffixes, superseded references, and NSN/CAGE data are checked so the quoted item matches your requirement.",
  },
  {
    step: "03",
    title: "Condition & Paperwork Confirmation",
    desc: "Supply options are evaluated against your acceptable condition and mandatory documentation. Only what can be supported is stated in the quotation.",
  },
  {
    step: "04",
    title: "Written Quotation",
    desc: "You receive a written quote stating the part number, condition, paperwork scope, lead time, and commercial terms for each line item.",
  },
  {
    step: "05",
    title: "Order Check & Protective Dispatch",
    desc: "Before shipment, approved orders are verified against the purchase order, checked for visible condition, packed for transit, and dispatched with agreed documents.",
  },
];

export default function QualityCompliancePage() {
  return (
    <>
      <JsonLd
        data={buildWebPageSchema({
          type: "WebPage",
          name: "Quality & Compliance | WirePump Sourcing",
          description:
            "Review WirePump quality assurance practices: part-number verification, transparent condition definitions, release documentation checks, and export packaging standards.",
          path: "/quality-compliance",
        })}
      />
      <section className="page-hero py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Quality & Compliance", path: "/quality-compliance" },
            ]}
          />
          <p className="eyebrow text-accent">Documentation-First Quoting</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Quality &amp; Compliance
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
            Clear verification, honest documentation scope, and disciplined
            packaging — built to support auditable B2B aviation and turbine
            procurement. We do not publish assumed certifications; every
            quotation states exactly what is offered.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <QuoteButton
              subject="Quality & Documentation Requirements"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-primary-hover"
            >
              Discuss Quality Requirements
              <ArrowRight className="h-3.5 w-3.5" />
            </QuoteButton>
            <Link
              href="/request-a-quote"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-white/10"
            >
              Submit RFQ With Documentation Scope
            </Link>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="eyebrow text-accent-strong">Four Quality Pillars</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              How We Reduce Procurement Risk
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              High-criticality components leave no room for guessed
              specifications or vague paperwork promises. These four practices
              shape every WirePump quotation and order.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="flex gap-4 rounded-2xl border border-border/80 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-accent shadow-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-navy">{p.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink">
                      {p.desc}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      {p.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Verification Workflow */}
      <section className="border-t border-border bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-accent-strong">Quality Workflow</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              From RFQ to Dispatch: Five Verification Steps
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Each stage is designed to keep part identity, condition, and
              paperwork aligned from your first email through final delivery.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {VERIFICATION_STEPS.map((step) => (
              <div
                key={step.step}
                className="group relative overflow-hidden rounded-2xl border border-border/80 bg-surface/60 p-5 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:bg-white hover:shadow-soft"
              >
                <span className="pointer-events-none absolute -top-2 -right-1 font-display text-5xl leading-none font-bold text-navy/[0.06]">
                  {step.step}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-accent">
                  <ClipboardCheck className="h-4 w-4" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-navy">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Counterfeit, legacy, export */}
      <section className="border-t border-border bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-accent-strong">Supply Integrity</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Counterfeit Risk, Legacy Parts &amp; Export Handling
            </h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-accent">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-navy">
                Counterfeit &amp; Unverified Part Prevention
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Unapproved or misrepresented parts are a persistent risk in
                secondary aviation and turbine markets. We verify part numbers
                and documentation scope before quoting, avoid unverified
                certification claims, and confirm exact condition and available
                paperwork in writing. Buyers are encouraged to specify
                traceability requirements so only matching options are proposed.
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-accent">
                <FileCheck2 className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-navy">
                Legacy &amp; Obsolete Part Research
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Worn data plates and decades of supersession history are common
                on aging airframes and industrial turbines. Share the stamped
                number, parent assembly reference, equipment serial number, and
                clear nameplate photos. We research current references and any
                proposed alternate, which must be verified for interchangeability
                before installation.
              </p>
              <Link
                href="/blog/legacy-parts-obsolescence-sourcing-guide"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-primary transition hover:text-accent-strong"
              >
                Read the legacy sourcing guide
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-accent">
                <Globe2 className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-navy">
                Protective Packaging &amp; Export Coordination
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Dispatch checks confirm part counts against the purchase order
                and visible condition before packing. Fluid ports are capped,
                sensitive electronics receive ESD protection, and parts are
                wrapped or crated for domestic or international transit.
                Incoterms, commercial invoices, and freight-forwarder handoff
                are confirmed on each quotation.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="border-t border-border bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion items={QUALITY_FAQS} />
        </div>
      </div>
    </>
  );
}
