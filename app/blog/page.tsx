import Link from "next/link";
import {
  ArrowRight,
  FileCheck2,
  Lightbulb,
  ShieldCheck,
} from "lucide-react";
import { getBlogs, getSiteCategories } from "@/lib/data";
import { BLOG_FAQS } from "@/lib/faqs";
import { buildWebPageSchema, createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import BlogDirectory from "@/components/BlogDirectory";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import QuoteButton from "@/components/QuoteButton";

export const metadata = createPageMetadata({
  title: "Blog | Aviation & Turbine Procurement Guides",
  description:
    "Read technical B2B sourcing guides covering aviation RFQs, documentation and condition standards, gas turbine hot-section sourcing, rotating equipment, and AOG procurement.",
  path: "/blog",
});

const GUIDE_BENEFITS = [
  {
    title: "Prepare Accurate RFQs",
    desc: "Checklists and templates that help you capture part numbers, equipment references, quantities, and delivery details on the first pass.",
    icon: FileCheck2,
  },
  {
    title: "Specify Condition & Paperwork",
    desc: "Plain-language explanations of condition terms, release documentation, traceability, and how to write requirements into your quotation request.",
    icon: ShieldCheck,
  },
  {
    title: "Plan Outages & AOG Events",
    desc: "Practical playbooks for structuring planned outage spares lists, handling urgent aircraft-on-ground requests, and managing legacy obsolescence.",
    icon: Lightbulb,
  },
];

export default function BlogIndexPage() {
  const posts = [...getBlogs()].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );
  const categories = getSiteCategories();

  return (
    <>
      <JsonLd
        data={buildWebPageSchema({
          type: "Blog",
          name: "Blog | Aviation & Turbine Procurement Guides",
          description:
            "Read technical B2B sourcing guides covering aviation RFQs, documentation and condition standards, gas turbine hot-section sourcing, rotating equipment, and AOG procurement.",
          path: "/blog",
        })}
      />
      <section className="relative isolate overflow-hidden border-b border-slate-200 bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eff6ff] py-14 text-navy-deep">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-200/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-slate-200/45 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Blog", path: "/blog" },
            ]}
          />
          <p className="eyebrow text-primary">WirePump Knowledge Desk</p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Blog &amp; Procurement Guides
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
            Practical technical notes written for aviation, turbine, and
            fluid-system buyers preparing RFQs, verifying documentation, and
            planning maintenance outages. {posts.length} in-depth guides and
            growing.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/request-a-quote"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-primary-hover"
            >
              Ready to Quote a Part?
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-5 py-2.5 text-xs font-semibold text-navy shadow-sm transition hover:border-primary hover:text-primary"
            >
              Browse the FAQ
            </Link>
          </div>
        </div>
      </section>

      {/* How these guides help */}
      <section className="border-b border-border bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {GUIDE_BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50/70 to-white p-5 transition duration-300 hover:border-primary/30 hover:shadow-soft"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h2 className="mt-4 text-base font-bold text-navy">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlogDirectory posts={posts} />

          {/* Browse by category */}
          <div className="mt-10 rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-bold text-navy">
                  Browse Related Part Categories
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Move directly from a guide to matching spare parts categories.
                </p>
              </div>
              <Link
                href="/categories"
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-primary hover:text-accent-strong"
              >
                All Categories
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-navy transition hover:border-primary/40 hover:bg-primary hover:text-white"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-br from-navy-deep via-navy to-primary/80 p-6 text-white shadow-card sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-bold">
                Have a Sourcing Question the Guides Don&apos;t Cover?
              </h3>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-300">
                Send RFQ and part-sourcing questions to{" "}
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="font-mono font-semibold text-accent hover:text-white"
                >
                  {SITE_CONFIG.email}
                </a>
                . Topic suggestions or general questions can go to{" "}
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="font-mono font-semibold text-accent hover:text-white"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
                .
              </p>
            </div>
            <QuoteButton className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-glow transition hover:bg-primary-hover">
              Request a Quote
            </QuoteButton>
          </div>
        </div>
      </section>

      <div className="border-t border-border bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion items={BLOG_FAQS} />
        </div>
      </div>
    </>
  );
}
