import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { RFQ_FAQS } from "@/lib/faqs";
import { buildWebPageSchema, createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import QuoteButton from "@/components/QuoteButton";
import RfqFormWithQuery from "@/components/RfqFormWithQuery";

export const metadata = createPageMetadata({
  title: "Request a Quote (RFQ) | WirePump B2B Supply",
  description:
    "Submit a B2B Request for Quotation for aircraft spare parts, turbine components, instrumentation, valves, rotating equipment, and test equipment from WirePump in Houston, TX.",
  path: "/request-a-quote",
});

const RFQ_STEPS = [
  {
    step: "01",
    title: "Receipt & Review",
    desc: "Our Houston desk reviews your submitted part numbers, quantities, and notes during business hours. Urgent AOG lines are routed first.",
  },
  {
    step: "02",
    title: "Part & Paperwork Verification",
    desc: "We check dash revisions, equipment applicability, acceptable condition options, and the documentation scope that can be supported.",
  },
  {
    step: "03",
    title: "Written Quotation",
    desc: "You receive a formal quotation confirming part number, condition, available documentation, lead-time estimate, and commercial terms.",
  },
  {
    step: "04",
    title: "PO, Packing & Dispatch",
    desc: "Once you approve the quote, items are verified against the purchase order, packed for transit, and dispatched with agreed documents.",
  },
];

const RFQ_FIELDS = [
  "Exact part number(s) with dash revision, modification suffix, NSN, or CAGE reference.",
  "Equipment make, model, and serial number for configuration-dependent parts.",
  "Required quantity and whether items must be matched, balanced, or serialized.",
  "Mandatory documentation such as Certificate of Conformance, authorized release certificates, or test reports.",
  "Delivery city, airport, or plant receiving location, plus target need-by date.",
  "Company name, contact person, and direct phone or email for follow-up.",
];

const RFQ_TEMPLATE = `Subject: RFQ — [Company] — [Part Number(s)] — [Need-by Date]

Company:        [Company name, country]
Contact:        [Name, email, phone]
Equipment:      [Aircraft / engine / turbine model & serial number]
Need-by date:   [Date and delivery city / airport / plant]

Line 1
  Part number:  [Exact PN with dash revision]
  Description:  [Short description or assembly reference]
  Quantity:     [Qty]
  Documents:    [CoC / Release certificate / Test report / Traceability]

Line 2
  Part number:  [Exact PN with dash revision]
  ...

Notes: [Urgency, core exchange, freight terms, or alternate part numbers]`;

export default function RequestAQuotePage() {
  return (
    <>
      <JsonLd
        data={buildWebPageSchema({
          type: "ContactPage",
          name: "Request a Quote (RFQ) | WirePump B2B Supply",
          description:
            "Submit a B2B Request for Quotation for aircraft spare parts, turbine components, instrumentation, valves, rotating equipment, and test equipment from WirePump in Houston, TX.",
          path: "/request-a-quote",
        })}
      />
      <section className="page-hero py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Request a Quote", path: "/request-a-quote" },
            ]}
          />
          <p className="eyebrow text-accent">Structured B2B Quotation</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Request a Quote (RFQ)
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
            Provide your part numbers, quantities, and documentation
            requirements below. Our Houston sales desk responds with written
            confirmation of availability, condition, lead time, and pricing —
            with no obligation and no online checkout.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-200">
            {[
              "No account required",
              "File uploads handled by email",
              "AOG requests prioritized",
            ].map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-surface py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border/80 bg-white p-5 shadow-soft sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-navy">
                Prefer to send your RFQ directly via email?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Open Gmail, Outlook, Yahoo Mail, or your default mail client
                addressed to{" "}
                <span className="font-mono font-semibold text-primary">
                  {SITE_CONFIG.email}
                </span>
                . For general, non-RFQ questions, write to{" "}
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="font-mono font-semibold text-primary hover:text-accent"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
                .
              </p>
            </div>
            <QuoteButton className="shrink-0 rounded-lg bg-navy px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-primary">
              Quick Mail Popup
            </QuoteButton>
          </div>

          <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft sm:p-8">
            <Suspense
              fallback={
                <div className="py-6 text-sm text-muted">Loading RFQ form...</div>
              }
            >
              <RfqFormWithQuery />
            </Suspense>
          </div>
        </div>
      </section>

      {/* What happens after submission */}
      <section className="border-t border-border bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-accent-strong">After You Submit</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              What Happens to Your RFQ
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Submitting a request for quotation simply starts a technical and
              commercial review. It does not create an order or any purchase
              obligation.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {RFQ_STEPS.map((item) => (
              <div
                key={item.step}
                className="group relative overflow-hidden rounded-2xl border border-border/80 bg-surface/60 p-5 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:bg-white hover:shadow-soft"
              >
                <span className="pointer-events-none absolute -top-2 -right-1 font-display text-5xl leading-none font-bold text-navy/[0.06]">
                  {item.step}
                </span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-accent">
                  {item.step === "01" ? (
                    <Mail className="h-4 w-4" />
                  ) : item.step === "02" ? (
                    <ShieldCheck className="h-4 w-4" />
                  ) : item.step === "03" ? (
                    <FileText className="h-4 w-4" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </span>
                <h3 className="mt-4 text-sm font-bold text-navy">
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

      {/* Checklist + Template */}
      <section className="border-t border-border bg-surface py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft lg:col-span-5">
            <p className="eyebrow text-accent-strong">Before You Hit Send</p>
            <h2 className="mt-3 text-xl font-bold tracking-tight text-navy sm:text-2xl">
              RFQ Checklist
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Complete requests are quoted faster because our desk spends less
              time clarifying basics and more time verifying supply.
            </p>
            <ul className="mt-5 space-y-3 text-sm text-ink">
              {RFQ_FIELDS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-border/70 bg-surface/70 p-3.5 text-xs leading-relaxed text-muted">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>
                Response time depends on part complexity and supply
                verification. Messages received during Houston business hours
                are typically reviewed the same business day.
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-border/80 bg-navy-deep shadow-card">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
                <div className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-white uppercase">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  Email RFQ Template
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  Copy &amp; adapt
                </span>
              </div>
              <pre className="scrollbar-slim overflow-x-auto p-5 font-mono text-[11px] leading-relaxed text-slate-200 sm:text-xs">
                {RFQ_TEMPLATE}
              </pre>
              <div className="flex flex-col gap-3 border-t border-white/10 bg-white/[0.03] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-relaxed text-slate-300">
                  Have a long BOM or spreadsheet? Email it directly to{" "}
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="font-mono font-semibold text-accent hover:text-white"
                  >
                    {SITE_CONFIG.email}
                  </a>{" "}
                  — one part number per line with quantity and target need-by date.
                </p>
                <Link
                  href="/blog/how-to-write-an-rfq-for-aircraft-and-turbine-spare-parts"
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-accent transition hover:text-white"
                >
                  Read the full RFQ guide
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Urgent callout */}
            <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-accent/30 bg-gradient-to-br from-accent-soft via-white to-surface p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-glow">
                  <Phone className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-navy">
                    Urgent AOG or Forced Outage?
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Put &ldquo;AOG&rdquo; in the subject line, email{" "}
                    <span className="font-mono font-semibold text-primary">
                      {SITE_CONFIG.email}
                    </span>
                    , and call{" "}
                    <a
                      href={SITE_CONFIG.phoneHref}
                      className="font-mono font-semibold text-primary hover:text-accent"
                    >
                      {SITE_CONFIG.phone}
                    </a>{" "}
                    for direct coordination.
                  </p>
                </div>
              </div>
              <a
                href={SITE_CONFIG.phoneHref}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-navy px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-primary"
              >
                Call Houston Desk
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="border-t border-border bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion items={RFQ_FAQS} />
        </div>
      </div>
    </>
  );
}
