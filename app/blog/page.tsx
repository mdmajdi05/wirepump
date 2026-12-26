import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock,
  FileCheck2,
  Lightbulb,
  ShieldCheck,
} from "lucide-react";
import { getBlogs, getSiteCategories } from "@/lib/data";
import { BLOG_FAQS } from "@/lib/faqs";
import { createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqAccordion from "@/components/FaqAccordion";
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
  const featured = posts[0];
  const rest = posts.slice(1);

  return (
    <>
      <section className="page-hero py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Blog", path: "/blog" },
            ]}
          />
          <p className="eyebrow text-accent">WirePump Knowledge Desk</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Blog &amp; Procurement Guides
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
            Practical technical notes written for aviation, turbine, and
            fluid-system buyers preparing RFQs, verifying documentation, and
            planning maintenance outages. {posts.length} in-depth guides and
            growing.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/request-a-quote"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
            >
              Ready to Quote a Part?
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-white/10"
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
                  className="rounded-2xl border border-border/80 bg-surface/60 p-5 transition duration-300 hover:border-primary/30 hover:bg-white hover:shadow-soft"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-accent">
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
          {/* Featured latest guide */}
          {featured && (
            <article className="group mb-10 overflow-hidden rounded-3xl border border-border/80 bg-white shadow-soft transition duration-300 hover:border-primary/30 hover:shadow-card">
              <div className="grid lg:grid-cols-12">
                <div className="relative overflow-hidden bg-gradient-to-br from-navy-deep via-navy to-primary/80 p-7 text-white lg:col-span-5 lg:p-9">
                  <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-40" />
                  <div className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full border border-white/10" />
                  <div className="relative">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-accent uppercase">
                      <BookOpen className="h-3 w-3" />
                      Latest Guide
                    </span>
                    <p className="mt-5 font-mono text-xs text-slate-300">
                      {featured.category}
                    </p>
                    <h2 className="mt-2 text-2xl leading-tight font-bold tracking-tight text-white lg:text-[1.7rem]">
                      <Link href={`/blog/${featured.slug}`} className="hover:text-accent">
                        {featured.title}
                      </Link>
                    </h2>
                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-accent" />
                        {featured.publishedAt}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-accent" />
                        {featured.readingMinutes} min read
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col p-7 lg:col-span-7 lg:p-9">
                  <p className="text-sm leading-relaxed text-ink">
                    {featured.excerpt}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {featured.description}
                  </p>
                  <ul className="mt-5 space-y-2">
                    {featured.sections.slice(0, 3).map((section) => (
                      <li
                        key={section.h2}
                        className="flex items-start gap-2 text-xs leading-relaxed text-muted"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        {section.h2}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/blog/${featured.slug}`}
                    className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-full bg-navy px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-primary"
                  >
                    Read the Full Guide
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          )}

          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow text-accent-strong">All Articles</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy">
                Sourcing Guides &amp; Technical Notes
              </h2>
            </div>
            <span className="text-xs text-muted">
              Showing {posts.length} guides · newest first
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {rest.map((post) => (
              <article
                key={post.slug}
                className="group flex flex-col rounded-2xl border border-border/80 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span className="rounded-full bg-primary/[0.08] px-2.5 py-1 text-[10px] font-bold tracking-wider text-primary uppercase">
                    {post.category}
                  </span>
                  <span>
                    Published {post.publishedAt} · {post.readingMinutes} min read
                  </span>
                </div>
                <h2 className="mt-4 text-xl leading-snug font-bold text-navy hover:text-primary">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">
                  {post.excerpt}
                </p>
                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-primary transition group-hover:text-accent-strong"
                >
                  Read Full Guide
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>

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
            <QuoteButton className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition hover:bg-accent-hover">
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
