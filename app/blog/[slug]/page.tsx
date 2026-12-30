import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  Inbox,
  List,
  Mail,
  PenLine,
  Phone,
} from "lucide-react";
import { getBlogBySlug, getBlogs, getSiteCategories } from "@/lib/data";
import { BLOG_FAQS } from "@/lib/faqs";
import { buildBlogPostingSchema, createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import {
  BlogActionBar,
  ReadingProgressBar,
  StickyToc,
} from "@/components/BlogArticleEnhancements";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import QuoteButton from "@/components/QuoteButton";

export async function generateStaticParams() {
  return getBlogs().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) return {};

  return createPageMetadata({
    title: post.title.slice(0, 60),
    description: post.description.slice(0, 160),
    path: `/blog/${post.slug}`,
  });
}

function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) notFound();

  const allPosts = getBlogs();
  const relatedCategories = getSiteCategories().filter((c) =>
    post.relatedCategorySlugs.includes(c.slug)
  );
  const relatedGuides = allPosts
    .filter(
      (p) =>
        p.slug !== post.slug &&
        (p.category === post.category ||
          p.relatedCategorySlugs.some((s) =>
            post.relatedCategorySlugs.includes(s)
          ))
    )
    .concat(allPosts.filter((p) => p.slug !== post.slug))
    .filter(
      (p, idx, arr) => arr.findIndex((x) => x.slug === p.slug) === idx
    )
    .slice(0, 3);

  const sectionIds = post.sections.map((s) => slugifyHeading(s.h2));
  const tocSections = post.sections.map((s, idx) => ({
    id: sectionIds[idx],
    label: s.h2,
  }));

  return (
    <>
      <ReadingProgressBar />
      <JsonLd data={buildBlogPostingSchema(post)} />

      <section className="relative isolate overflow-hidden border-b border-sky-100 bg-gradient-to-br from-[#f8fbff] via-[#eef6ff] to-[#fff8ef] py-12 text-navy-deep">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-200/45 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-amber-200/40 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Blog", path: "/blog" },
              { name: post.category, path: `/blog/${post.slug}` },
            ]}
          />
          <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="rounded-full border border-sky-200 bg-white px-3 py-1 text-[10px] font-bold tracking-wider text-primary uppercase shadow-sm">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-primary" />
              Updated {post.updatedAt}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-amber-600" />
              {post.readingMinutes} min read
            </span>
          </div>
          <h1 className="font-display text-3xl leading-tight font-bold tracking-tight text-slate-900 sm:text-4xl">
            {post.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {post.excerpt}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-sky-200/70 pt-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <PenLine className="h-3.5 w-3.5 text-primary" />
                WirePump Sourcing Desk · Houston, TX
              </span>
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="inline-flex items-center gap-1.5 font-mono font-semibold text-primary transition hover:text-amber-600"
              >
                <Mail className="h-3.5 w-3.5" />
                {SITE_CONFIG.email}
              </a>
            </div>
            <BlogActionBar slug={post.slug} />
          </div>
        </div>
      </section>

      <article className="bg-surface py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Main article */}
          <div className="space-y-8 lg:col-span-8">
            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft sm:p-9">
              {/* On this page */}
              <nav
                aria-label="On this page"
                className="mb-8 rounded-xl border border-border/70 bg-surface/70 p-5"
              >
                <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-accent-strong uppercase">
                  <List className="h-3.5 w-3.5" />
                  In This Guide
                </p>
                <ol className="mt-3 grid gap-1.5 sm:grid-cols-2">
                  {post.sections.map((section, idx) => (
                    <li key={section.h2}>
                      <a
                        href={`#${sectionIds[idx]}`}
                        className="group flex items-start gap-2 text-sm text-ink transition hover:text-primary"
                      >
                        <span className="mt-0.5 font-mono text-[10px] font-bold text-primary">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="group-hover:underline">
                          {section.h2}
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              <div className="space-y-9">
                {post.sections.map((section, idx) => (
                  <section
                    key={section.h2}
                    id={sectionIds[idx]}
                    className="scroll-mt-28 space-y-3.5"
                  >
                    <h2 className="flex items-baseline gap-3 text-xl font-bold tracking-tight text-navy sm:text-2xl">
                      <span className="font-mono text-xs font-bold text-accent-strong">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      {section.h2}
                    </h2>
                    {section.paragraphs.map((p, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-[15px] leading-relaxed text-ink"
                      >
                        {p}
                      </p>
                    ))}
                    {section.list && (
                      <ul className="space-y-2.5 rounded-xl border-l-2 border-accent bg-surface py-4 pr-5 pl-8 text-sm text-ink">
                        {section.list.map((item) => (
                          <li key={item} className="list-disc leading-relaxed">
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>

              {/* Author / desk box */}
              <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-border/80 bg-surface/70 p-5 sm:flex-row sm:items-start">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-accent">
                  <PenLine className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[10px] font-bold tracking-[0.16em] text-accent-strong uppercase">
                    About the Author
                  </p>
                  <h3 className="mt-1 text-sm font-bold text-navy">
                    WirePump Sourcing Desk
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    Written by the Houston quotation desk at WirePump, an
                    independent B2B sourcing partner supporting aviation
                    maintenance, power generation, oil &amp; gas, marine,
                    industrial manufacturing, and defense power teams. This
                    guide reflects general industry practice and is intended
                    for procurement and maintenance professionals; always
                    follow your own approved maintenance, quality, and
                    regulatory procedures.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[11px]">
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="inline-flex items-center gap-1.5 font-mono font-semibold text-primary hover:text-accent"
                    >
                      <Mail className="h-3 w-3" />
                      {SITE_CONFIG.email}
                    </a>
                    <a
                      href={`mailto:${SITE_CONFIG.contactEmail}`}
                      className="inline-flex items-center gap-1.5 font-mono font-semibold text-primary hover:text-accent"
                    >
                      <Inbox className="h-3 w-3" />
                      {SITE_CONFIG.contactEmail}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-deep via-navy to-primary/80 p-6 text-white shadow-card sm:p-8">
              <div className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full border border-white/10" />
              <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.16em] text-accent uppercase">
                    Ready When You Are
                  </p>
                  <h3 className="mt-1.5 text-xl font-bold">
                    Have part numbers ready for quotation?
                  </h3>
                  <p className="mt-2 max-w-lg text-xs leading-relaxed text-slate-300">
                    Send RFQs and BOM lists to{" "}
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="font-mono font-semibold text-accent hover:text-white"
                    >
                      {SITE_CONFIG.email}
                    </a>{" "}
                    or use the structured RFQ form. General questions about our
                    desk, guides, or services can go to{" "}
                    <a
                      href={`mailto:${SITE_CONFIG.contactEmail}`}
                      className="font-mono font-semibold text-accent hover:text-white"
                    >
                      {SITE_CONFIG.contactEmail}
                    </a>
                    . For urgent AOG events, call{" "}
                    <a
                      href={SITE_CONFIG.phoneHref}
                      className="font-mono font-semibold text-accent hover:text-white"
                    >
                      {SITE_CONFIG.phone}
                    </a>
                    .
                  </p>
                </div>
                <div className="flex shrink-0 flex-col gap-2.5">
                  <QuoteButton
                    subject={`Inquiry from guide: ${post.title}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
                  >
                    Request a Quote
                    <ArrowRight className="h-3.5 w-3.5" />
                  </QuoteButton>
                  <Link
                    href="/request-a-quote"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
                  >
                    Open RFQ Form
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="space-y-5 lg:sticky lg:top-24">
              <StickyToc sections={tocSections} />
            {relatedCategories.length > 0 && (
              <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft">
                <h2 className="text-[11px] font-bold tracking-[0.16em] text-accent-strong uppercase">
                  Related Part Categories
                </h2>
                <div className="mt-3.5 space-y-2.5">
                  {relatedCategories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/categories/${cat.slug}`}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-surface/60 px-3.5 py-3 transition hover:border-primary/40 hover:bg-white"
                    >
                      <span>
                        <span className="block text-xs font-bold text-navy group-hover:text-primary">
                          {cat.name}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-muted">
                          {cat.group}
                        </span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-primary transition group-hover:translate-x-0.5" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft">
              <h2 className="text-[11px] font-bold tracking-[0.16em] text-accent-strong uppercase">
                Talk to the Sourcing Desk
              </h2>
              <ul className="mt-3.5 space-y-3 text-xs text-ink">
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>
                    <span className="block text-[10px] font-semibold tracking-wider text-muted uppercase">
                      Sales &amp; RFQs
                    </span>
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="font-mono font-semibold text-primary hover:text-accent"
                    >
                      {SITE_CONFIG.email}
                    </a>
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Inbox className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>
                    <span className="block text-[10px] font-semibold tracking-wider text-muted uppercase">
                      General Inquiries
                    </span>
                    <a
                      href={`mailto:${SITE_CONFIG.contactEmail}`}
                      className="font-mono font-semibold text-primary hover:text-accent"
                    >
                      {SITE_CONFIG.contactEmail}
                    </a>
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>
                    <span className="block text-[10px] font-semibold tracking-wider text-muted uppercase">
                      Houston Desk
                    </span>
                    <a
                      href={SITE_CONFIG.phoneHref}
                      className="font-mono font-semibold text-primary hover:text-accent"
                    >
                      {SITE_CONFIG.phone}
                    </a>
                  </span>
                </li>
              </ul>
              <p className="mt-4 border-t border-border/70 pt-3 text-[11px] leading-relaxed text-muted">
                {SITE_CONFIG.hours} · {SITE_CONFIG.address.city},{" "}
                {SITE_CONFIG.address.state}
              </p>
            </div>

            {relatedGuides.length > 0 && (
              <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft">
                <h2 className="text-[11px] font-bold tracking-[0.16em] text-accent-strong uppercase">
                  Related Guides
                </h2>
                <div className="mt-3.5 space-y-3">
                  {relatedGuides.map((guide) => (
                    <Link
                      key={guide.slug}
                      href={`/blog/${guide.slug}`}
                      className="group block border-b border-border/60 pb-3 last:border-b-0 last:pb-0"
                    >
                      <span className="text-[10px] font-semibold tracking-wider text-accent-strong uppercase">
                        {guide.category}
                      </span>
                      <span className="mt-1 block text-xs leading-snug font-bold text-navy group-hover:text-primary">
                        {guide.title}
                      </span>
                      <span className="mt-1 block text-[10px] text-muted">
                        {guide.readingMinutes} min read
                      </span>
                    </Link>
                  ))}
                </div>
                <Link
                  href="/blog"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-accent-strong"
                >
                  View all guides
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to All Guides
            </Link>
            </div>
          </aside>
        </div>
      </article>

      <div className="border-t border-border bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion items={BLOG_FAQS} />
        </div>
      </div>
    </>
  );
}
