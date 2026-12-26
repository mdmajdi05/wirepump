import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FileCheck2,
  Inbox,
  Mail,
  Phone,
} from "lucide-react";
import {
  ABOUT_FAQS,
  BLOG_FAQS,
  BRANDS_FAQS,
  CATEGORIES_FAQS,
  CONTACT_FAQS,
  HOME_FAQS,
  INDUSTRIES_FAQS,
  PRODUCTS_FAQS,
  QUALITY_FAQS,
  RFQ_FAQS,
} from "@/lib/faqs";
import { createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqAccordion from "@/components/FaqAccordion";

export const metadata = createPageMetadata({
  title: "FAQ | WirePump Aviation & Turbine Supply",
  description:
    "Answers to common B2B buyer questions about WirePump quotation workflow, part-number search, documentation, AOG requests, and global shipping from Houston.",
  path: "/faq",
});

const QUICK_HELP = [
  {
    title: "Request a Quote",
    desc: "Submit part numbers, quantities, and documentation requirements through the structured RFQ form.",
    href: "/request-a-quote",
    icon: FileCheck2,
  },
  {
    title: "Contact the Desk",
    desc: "Reach sales at sales@wirepump.com or our general inbox at contactus@wirepump.com. Call +1 713-766-0381 during Houston business hours.",
    href: "/contact",
    icon: Mail,
  },
  {
    title: "Read Procurement Guides",
    desc: "In-depth articles on RFQ writing, condition and release documentation, instrumentation sourcing, hot-section components, and AOG playbooks.",
    href: "/blog",
    icon: BookOpen,
  },
];

const FAQ_SECTIONS = [
  { items: HOME_FAQS, heading: "General & Quotation Model", includeSchema: true },
  { items: PRODUCTS_FAQS, heading: "Catalog & Part Search", includeSchema: false },
  { items: CATEGORIES_FAQS, heading: "Product Categories", includeSchema: false },
  { items: BRANDS_FAQS, heading: "Brands & Manufacturers", includeSchema: false },
  { items: INDUSTRIES_FAQS, heading: "Industries & Sectors", includeSchema: false },
  { items: QUALITY_FAQS, heading: "Quality & Documentation", includeSchema: false },
  { items: RFQ_FAQS, heading: "Submitting an RFQ", includeSchema: false },
  { items: BLOG_FAQS, heading: "Blog & Guides", includeSchema: false },
  { items: CONTACT_FAQS, heading: "Contact & Response Times", includeSchema: false },
  { items: ABOUT_FAQS, heading: "About WirePump", includeSchema: false },
];

export default function FaqPage() {
  const totalQuestions = FAQ_SECTIONS.reduce(
    (sum, section) => sum + section.items.length,
    0
  );

  return (
    <>
      <section className="page-hero py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "FAQ", path: "/faq" },
            ]}
          />
          <p className="eyebrow text-accent">Knowledge Base</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
            Clear answers on how WirePump quotes, verifies, documents, and ships
            aviation and industrial gas turbine spare parts. {totalQuestions}{" "}
            answers across {FAQ_SECTIONS.length} topics — from part-number
            search and condition definitions to AOG routing and export
            logistics.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-200">
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="inline-flex items-center gap-1.5 transition hover:text-accent"
            >
              <Mail className="h-3.5 w-3.5 text-accent" />
              <span className="font-mono">{SITE_CONFIG.email}</span>
            </a>
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="inline-flex items-center gap-1.5 transition hover:text-accent"
            >
              <Inbox className="h-3.5 w-3.5 text-accent" />
              <span className="font-mono">{SITE_CONFIG.contactEmail}</span>
            </a>
            <a
              href={SITE_CONFIG.phoneHref}
              className="inline-flex items-center gap-1.5 transition hover:text-accent"
            >
              <Phone className="h-3.5 w-3.5 text-accent" />
              <span className="font-mono">{SITE_CONFIG.phone}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Quick help */}
      <section className="border-b border-border bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-3">
            {QUICK_HELP.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex items-start gap-3.5 rounded-2xl border border-border/80 bg-surface/60 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-white hover:shadow-soft"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-accent transition group-hover:bg-primary group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="flex items-center gap-1.5 text-sm font-bold text-navy group-hover:text-primary">
                      {item.title}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                    <span className="mt-1.5 block text-xs leading-relaxed text-muted">
                      {item.desc}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl divide-y divide-border bg-surface px-4 sm:px-6 lg:px-8">
        {FAQ_SECTIONS.map((section) => (
          <FaqAccordion
            key={section.heading}
            items={section.items}
            heading={section.heading}
            includeSchema={section.includeSchema}
          />
        ))}
      </div>
    </>
  );
}
