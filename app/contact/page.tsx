import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe2,
  Inbox,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { CONTACT_FAQS } from "@/lib/faqs";
import { buildContactPageSchema, createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqAccordion from "@/components/FaqAccordion";
import InquiryForm from "@/components/InquiryForm";
import JsonLd from "@/components/JsonLd";
import QuoteButton from "@/components/QuoteButton";

export const metadata = createPageMetadata({
  title: "Contact WirePump | Houston Sales Desk",
  description:
    "Contact WirePump in Houston, Texas for aviation and turbine spare parts quotes. Call +1 713-766-0381, email sales@wirepump.com for RFQs, or contactus@wirepump.com for general inquiries.",
  path: "/contact",
});

const EMAIL_ROUTING = [
  {
    title: "Sales & RFQ Desk",
    email: SITE_CONFIG.email,
    bestFor: [
      "Part-number quotations and multi-line BOM lists",
      "Urgent AOG and forced-outage sourcing requests",
      "Condition, documentation, and lead-time questions",
      "Cross-reference and superseded part-number research",
    ],
    icon: Mail,
    accent: true,
  },
  {
    title: "General Inquiries",
    email: SITE_CONFIG.contactEmail,
    bestFor: [
      "Company, administrative, or general correspondence",
      "Website feedback and sourcing guide topic suggestions",
      "Vendor, partner, and non-RFQ commercial messages",
      "Routing requests to the correct internal desk",
    ],
    icon: Inbox,
    accent: false,
  },
];

const MESSAGE_CHECKLIST = [
  "Your company name, country, and a direct phone or email for follow-up.",
  "Exact part numbers including dash revisions, NSN, or CAGE references.",
  "Equipment make, model, and serial number where applicability matters.",
  "Required quantity, acceptable condition, and target need-by date.",
  "Mandatory documentation such as a Certificate of Conformance or release certificate.",
  "Delivery city, airport, or plant receiving location and any export requirements.",
];

const ROUTING_STEPS = [
  {
    step: "01",
    title: "Message received & triaged",
    desc: "Inquiries arriving during Houston business hours are reviewed the same business day. Messages marked AOG or URGENT are routed first to the sales desk.",
  },
  {
    step: "02",
    title: "Routed to the right desk",
    desc: "RFQs and technical sourcing requests go to sales@wirepump.com. General, administrative, or non-quotation questions are handled through contactus@wirepump.com.",
  },
  {
    step: "03",
    title: "Verification & written response",
    desc: "Our team verifies part numbers, checks available condition and documentation, and replies with a written quotation or a clear request for any missing detail.",
  },
];

export default function ContactPage() {
  return (
    <>
      <JsonLd data={buildContactPageSchema()} />

      <section className="page-hero py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Contact Us", path: "/contact" },
            ]}
          />
          <p className="eyebrow text-accent">Houston B2B Desk</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Contact Our Sales Team
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Reach our Houston B2B sourcing desk for part inquiries, urgent AOG
            support, bulk order quoting, or general commercial questions. No
            online checkout, no automated pricing — every quotation is prepared
            and confirmed in writing by our team.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-200">
            <a
              href={SITE_CONFIG.phoneHref}
              className="inline-flex items-center gap-2 font-mono font-semibold transition hover:text-accent"
            >
              <Phone className="h-4 w-4 text-accent" />
              {SITE_CONFIG.phone}
            </a>
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="inline-flex items-center gap-2 font-mono text-sm transition hover:text-accent"
            >
              <Mail className="h-4 w-4 text-accent" />
              {SITE_CONFIG.email}
            </a>
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="inline-flex items-center gap-2 font-mono text-sm transition hover:text-accent"
            >
              <Inbox className="h-4 w-4 text-accent" />
              {SITE_CONFIG.contactEmail}
            </a>
          </div>
        </div>
      </section>

      <section className="bg-surface py-14">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Contact Details */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <h2 className="text-lg font-bold text-navy">
                Direct Contact Details
              </h2>
              <ul className="mt-5 space-y-4 text-sm text-ink">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-semibold text-navy">Office Address</p>
                    <p className="mt-0.5 text-muted">
                      {SITE_CONFIG.address.full}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-semibold text-navy">Phone</p>
                    <a
                      href={SITE_CONFIG.phoneHref}
                      className="mt-0.5 block font-mono text-primary hover:text-accent"
                    >
                      {SITE_CONFIG.phone}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-semibold text-navy">
                      Sales &amp; RFQ Email
                    </p>
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="mt-0.5 block font-mono text-primary hover:text-accent"
                    >
                      {SITE_CONFIG.email}
                    </a>
                    <p className="mt-1 text-xs text-muted">
                      Quotations, part numbers, AOG requests, and technical
                      sourcing.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Inbox className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-semibold text-navy">
                      General Inquiries Email
                    </p>
                    <a
                      href={`mailto:${SITE_CONFIG.contactEmail}`}
                      className="mt-0.5 block font-mono text-primary hover:text-accent"
                    >
                      {SITE_CONFIG.contactEmail}
                    </a>
                    <p className="mt-1 text-xs text-muted">
                      General company, administrative, and non-quotation
                      correspondence.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-semibold text-navy">Business Hours</p>
                    <p className="mt-0.5 text-muted">{SITE_CONFIG.hours}</p>
                  </div>
                </li>
              </ul>

              <QuoteButton className="mt-6 w-full rounded-xl bg-navy px-4 py-2.5 text-center text-xs font-bold text-white shadow-sm transition hover:bg-primary">
                Open Quick Email Popup (Gmail / Outlook / Yahoo)
              </QuoteButton>
            </div>

            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <h3 className="flex items-center gap-2 text-sm font-bold text-navy">
                <Globe2 className="h-4 w-4 text-primary" />
                Service Area &amp; Shipping
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Our Houston, Texas desk supports domestic U.S. deliveries and
                international export shipments. Freight terms, export packing,
                and documentation requirements are confirmed on each written
                quotation before dispatch.
              </p>
              <Link
                href="/quality-compliance"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-primary transition hover:text-accent-strong"
              >
                Review quality &amp; export practices
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Contact Form (No file upload input!) */}
          <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft lg:col-span-7">
            <h2 className="text-lg font-bold text-navy">Send a Message</h2>
            <p className="mt-1 mb-5 text-xs text-muted">
              Complete the form below for general inquiries or sales contact.
              Submissions are reviewed by our Houston team during business
              hours.
            </p>
            <InquiryForm defaultInquiryType="Contact Sales" compact />
          </div>
        </div>
      </section>

      {/* Which email should I use? */}
      <section className="border-t border-border bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-accent-strong">Choose the Right Inbox</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Which Email Should I Use?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Routing your message to the correct address helps our team respond
              faster. Both inboxes are monitored by the Houston desk during
              standard business hours.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {EMAIL_ROUTING.map((route) => {
              const Icon = route.icon;
              return (
                <div
                  key={route.email}
                  className={`relative overflow-hidden rounded-2xl border p-6 shadow-soft ${
                    route.accent
                      ? "border-primary/25 bg-gradient-to-br from-navy-deep via-navy to-primary/80 text-white"
                      : "border-border/80 bg-surface/60 text-ink"
                  }`}
                >
                  {route.accent && (
                    <div className="pointer-events-none absolute -top-16 -right-12 h-40 w-40 rounded-full border border-white/10" />
                  )}
                  <div className="relative flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        route.accent
                          ? "bg-accent text-navy-deep shadow-glow"
                          : "bg-navy text-accent"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3
                        className={`text-base font-bold ${
                          route.accent ? "text-white" : "text-navy"
                        }`}
                      >
                        {route.title}
                      </h3>
                      <a
                        href={`mailto:${route.email}`}
                        className={`font-mono text-xs font-semibold transition ${
                          route.accent
                            ? "text-accent hover:text-white"
                            : "text-primary hover:text-accent-strong"
                        }`}
                      >
                        {route.email}
                      </a>
                    </div>
                  </div>
                  <p
                    className={`relative mt-4 text-[11px] font-bold tracking-[0.14em] uppercase ${
                      route.accent ? "text-accent" : "text-accent-strong"
                    }`}
                  >
                    Best for
                  </p>
                  <ul className="relative mt-2.5 space-y-2 text-sm">
                    {route.bestFor.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            route.accent ? "text-accent" : "text-primary"
                          }`}
                        />
                        <span
                          className={
                            route.accent ? "text-slate-200" : "text-ink"
                          }
                        >
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="relative mt-5 flex flex-wrap gap-2.5">
                    {route.accent ? (
                      <QuoteButton className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition hover:bg-accent-hover">
                        Open Quote Popup
                      </QuoteButton>
                    ) : (
                      <a
                        href={`mailto:${route.email}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-primary"
                      >
                        Email General Inbox
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <Link
                      href="/request-a-quote"
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                        route.accent
                          ? "border-white/20 bg-white/[0.06] text-white hover:border-white/40 hover:bg-white/10"
                          : "border-border bg-white text-navy hover:border-primary/40 hover:text-primary"
                      }`}
                    >
                      Full RFQ Form
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* What to include + routing */}
      <section className="border-t border-border bg-surface py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft lg:col-span-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-strong">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-navy">
                  What to Include in Your Message
                </h2>
                <p className="text-xs text-muted">
                  Complete details help us quote accurately on the first pass.
                </p>
              </div>
            </div>
            <ul className="mt-5 grid gap-3 text-sm text-ink">
              {MESSAGE_CHECKLIST.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl border border-border/70 bg-surface/70 p-3.5 text-xs leading-relaxed text-muted">
              Need to send a spreadsheet, drawing, or nameplate photo? The web
              form does not accept file uploads for security and simplicity.
              Email attachments directly to{" "}
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="font-mono font-semibold text-primary hover:text-accent"
              >
                {SITE_CONFIG.email}
              </a>
              .
            </p>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div>
              <p className="eyebrow text-accent-strong">After You Reach Out</p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy">
                How Your Message Is Handled
              </h2>
            </div>
            {ROUTING_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex gap-4 rounded-2xl border border-border/80 bg-white p-5 shadow-soft"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy font-mono text-xs font-bold text-accent">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-navy">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
            <p className="text-xs leading-relaxed text-muted">
              For urgent aircraft-on-ground or forced-outage events, email{" "}
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="font-mono font-semibold text-primary hover:text-accent"
              >
                {SITE_CONFIG.email}
              </a>{" "}
              with &ldquo;AOG&rdquo; in the subject line and call{" "}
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
      </section>

      <div className="border-t border-border bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion items={CONTACT_FAQS} />
        </div>
      </div>
    </>
  );
}
