import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Inbox,
  Mail,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import { getProductBySlugAsync } from "@/lib/catalog-service";
import {
  getAllProductSlugsForStatic,
  getRelatedProducts,
  getSiteCategoryForProduct,
} from "@/lib/data";
import { getProductFaqs } from "@/lib/faqs";
import { buildProductSchema, createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import Breadcrumbs from "@/components/Breadcrumbs";
import CategoryIcon from "@/components/CategoryIcon";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import QuoteButton from "@/components/QuoteButton";

const VERIFICATION_STEPS = [
  {
    step: "01",
    title: "Part-Number Match",
    desc: "We verify the base part number, dash revision, and any superseded references against your equipment details before supply is proposed.",
    icon: FileCheck2,
  },
  {
    step: "02",
    title: "Condition Confirmation",
    desc: "The quotation states the exact condition offered — factory new, new surplus, overhauled, repaired, serviceable, or as-removed.",
    icon: BadgeCheck,
  },
  {
    step: "03",
    title: "Documentation Scope",
    desc: "We confirm in writing which release documents, test reports, or traceability records can actually be provided for the quoted unit.",
    icon: FileText,
  },
  {
    step: "04",
    title: "Pack & Dispatch",
    desc: "Approved orders are checked against the purchase order, protected for transit, and dispatched with the agreed paperwork.",
    icon: PackageCheck,
  },
];

const CONDITION_OPTIONS = [
  "Factory New",
  "New Surplus",
  "Overhauled",
  "Repaired",
  "Serviceable",
  "As-Removed",
];

const DOCUMENT_REQUESTS = [
  "Certificate of Conformance (CoC)",
  "Authorized release certificates where applicable",
  "Overhaul or functional test reports",
  "Traceability / back-to-birth records",
  "Certificate of Origin for export",
  "Preservation & shelf-life statements",
];

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return getAllProductSlugsForStatic(64).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { product } = await getProductBySlugAsync(slug);
  if (!product) return {};

  return createPageMetadata({
    title: `${product.partNumber} | ${product.displayTitle}`,
    description: `Request a B2B quote for ${product.partNumber} (${product.displayTitle}) by ${product.manufacturer}. Confirm availability, condition, and paperwork from WirePump.`,
    path: `/products/${product.slug}`,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { product } = await getProductBySlugAsync(slug);
  if (!product) notFound();

  const category = getSiteCategoryForProduct(product);
  const related = getRelatedProducts(product, 4);
  const faqs = getProductFaqs(product);

  const specEntries = Object.entries(product.specifications || {});

  return (
    <>
      <JsonLd data={buildProductSchema(product, category?.name)} />

      <section className="page-hero py-10 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Products", path: "/products" },
              ...(category
                ? [
                    {
                      name: category.name,
                      path: `/categories/${category.slug}`,
                    },
                  ]
                : []),
              { name: product.partNumber, path: `/products/${product.slug}` },
            ]}
          />

          <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-accent shadow-lg backdrop-blur-md">
                <CategoryIcon
                  categoryOrIcon={category?.slug || product.categorySlug}
                  className="h-8 w-8"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-accent/15 px-2.5 py-1 text-[10px] font-bold tracking-wider text-accent uppercase">
                    {product.manufacturer}
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-300">
                    PN: {product.partNumber}
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  {product.displayTitle}
                </h1>
                <p className="mt-1.5 text-sm text-slate-300">
                  {category
                    ? product.type && product.type !== category.name
                      ? `${category.name} · ${product.type}`
                      : category.name
                    : product.type || "Aviation & Turbine Spare Part"}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2.5">
              <QuoteButton
                partNumber={product.partNumber}
                productName={product.displayTitle}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
              >
                Request a Quote
              </QuoteButton>
              <Link
                href={`/request-a-quote?partNumber=${encodeURIComponent(
                  product.partNumber
                )}&productName=${encodeURIComponent(product.displayTitle)}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-white/10"
              >
                <FileText className="h-4 w-4" />
                RFQ Form
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Main Column */}
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <h2 className="text-lg font-bold text-navy">Product Overview</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink">
                {product.description}
              </p>
            </div>

            {/* Verification Before Ordering */}
            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="eyebrow text-accent-strong">
                    Verification Before Ordering
                  </p>
                  <h2 className="mt-2 text-lg font-bold text-navy">
                    How {product.partNumber} Is Verified &amp; Quoted
                  </h2>
                </div>
                <Link
                  href="/quality-compliance"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-accent-strong"
                >
                  Quality &amp; Compliance
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {VERIFICATION_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.step}
                      className="flex gap-3.5 rounded-xl border border-border/70 bg-surface/60 p-4"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy text-accent">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-navy">
                          <span className="mr-1.5 font-mono text-[10px] text-accent-strong">
                            {item.step}
                          </span>
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-muted">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Key Identification Table */}
            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <h2 className="text-lg font-bold text-navy">
                Identification &amp; Reference Data
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <tbody className="divide-y divide-border">
                    <tr>
                      <th className="w-1/3 py-2.5 pr-4 font-semibold text-navy">
                        Part Number / MPN
                      </th>
                      <td className="py-2.5 font-mono text-primary">
                        {product.partNumber}
                      </td>
                    </tr>
                    <tr>
                      <th className="py-2.5 pr-4 font-semibold text-navy">
                        Manufacturer Ref
                      </th>
                      <td className="py-2.5 text-ink">{product.manufacturer}</td>
                    </tr>
                    <tr>
                      <th className="py-2.5 pr-4 font-semibold text-navy">
                        NSN Reference
                      </th>
                      <td className="py-2.5 font-mono text-ink">
                        {product.nsn || "Confirm on RFQ"}
                      </td>
                    </tr>
                    <tr>
                      <th className="py-2.5 pr-4 font-semibold text-navy">
                        CAGE Code
                      </th>
                      <td className="py-2.5 font-mono text-ink">
                        {product.cage || "Confirm on RFQ"}
                      </td>
                    </tr>
                    <tr>
                      <th className="py-2.5 pr-4 font-semibold text-navy">
                        FSG / FSC
                      </th>
                      <td className="py-2.5 font-mono text-ink">
                        {product.fsg || "—"} / {product.fsc || "—"}
                      </td>
                    </tr>
                    <tr>
                      <th className="py-2.5 pr-4 font-semibold text-navy">
                        Condition Options
                      </th>
                      <td className="py-2.5 text-ink">
                        {product.condition || "Confirmed by quote"}
                      </td>
                    </tr>
                    <tr>
                      <th className="py-2.5 pr-4 font-semibold text-navy">
                        Availability &amp; Price
                      </th>
                      <td className="py-2.5 font-medium text-accent">
                        Confirmed via written B2B quotation
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Technical Specifications */}
            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <h2 className="text-lg font-bold text-navy">
                Technical Specifications
              </h2>
              <p className="mt-1 text-xs text-muted">
                Specifications below are placeholders unless confirmed against
                OEM drawing revision at the time of quotation.
              </p>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {specEntries.map(([key, val]) => (
                  <div
                    key={key}
                    className="border border-border/70 bg-surface/60 p-3"
                  >
                    <dt className="text-[11px] font-semibold tracking-wider text-muted uppercase">
                      {key.replace(/([A-Z])/g, " $1")}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-ink">
                      {Array.isArray(val) ? val.join(", ") : val || "Verify on RFQ"}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Condition & Documentation Options */}
            <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
              <h2 className="text-lg font-bold text-navy">
                Condition &amp; Documentation Options
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Availability of any condition or document depends on the
                specific part number and supply channel. Everything offered is
                confirmed in writing on your quotation before order placement.
              </p>
              <div className="mt-4 grid gap-5 md:grid-cols-2">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.16em] text-accent-strong uppercase">
                    Conditions to State in Your RFQ
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {CONDITION_OPTIONS.map((cond) => (
                      <span
                        key={cond}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-navy"
                      >
                        <CheckCircle2 className="h-3 w-3 text-primary" />
                        {cond}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    Rank acceptable options if more than one condition works
                    for your maintenance program. If a specific condition is
                    mandatory, say so explicitly.
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-[0.16em] text-accent-strong uppercase">
                    Documentation Buyers Commonly Request
                  </p>
                  <ul className="mt-3 space-y-2 text-xs text-ink">
                    {DOCUMENT_REQUESTS.map((doc) => (
                      <li key={doc} className="flex items-start gap-2">
                        <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {product.crossReferences && product.crossReferences.length > 0 && (
              <div className="rounded-2xl border border-border/80 bg-white p-6 shadow-soft">
                <h2 className="text-lg font-bold text-navy">
                  Cross-Reference Identifiers
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Verify interchangeability with manufacturer data or engineering
                  approval prior to installation.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.crossReferences.map((ref) => (
                    <span
                      key={ref}
                      className="rounded-lg border border-border bg-surface px-3 py-1 font-mono text-xs font-medium text-navy"
                    >
                      {ref}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft">
              <h2 className="text-sm font-bold tracking-wider text-navy uppercase">
                Quotation Checklist
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs text-ink">
                {[
                  "Exact part number & dash revision",
                  "Aircraft, engine, or turbine model",
                  "Required quantity & target date",
                  "Mandatory release documentation",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <QuoteButton
                partNumber={product.partNumber}
                productName={product.displayTitle}
                className="mt-5 w-full rounded-xl bg-accent px-4 py-2.5 text-center text-xs font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
              >
                Email {SITE_CONFIG.email}
              </QuoteButton>
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-primary transition hover:text-accent"
              >
                <Inbox className="h-3 w-3" />
                General inquiries: {SITE_CONFIG.contactEmail}
              </a>
            </div>

            <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft">
              <h2 className="flex items-center gap-2 text-sm font-bold tracking-wider text-navy uppercase">
                <PackageCheck className="h-4 w-4 text-primary" />
                Packaging, Lead Time &amp; Export
              </h2>
              <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-muted">
                <li className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>
                    Lead time for {product.partNumber} is confirmed on your
                    written quotation once supply and documentation are
                    verified.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <PackageCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>
                    Fluid ports are capped, electronics receive ESD protection,
                    and items are wrapped or crated for domestic or export
                    transit.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>
                    Commercial invoice, Certificate of Origin, and
                    freight-forwarder handoff are coordinated from Houston, TX.
                  </span>
                </li>
              </ul>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-deep via-navy to-primary/80 p-5 text-white shadow-card">
              <ShieldCheck className="h-6 w-6 text-accent" />
              <h3 className="mt-3 text-base font-semibold">
                Need Urgent AOG Support?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Call our Houston desk directly for urgent procurement inquiries
                referencing {product.partNumber}. Add &ldquo;AOG&rdquo; to the
                subject line when emailing{" "}
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="font-mono font-semibold text-accent hover:text-white"
                >
                  {SITE_CONFIG.email}
                </a>
                .
              </p>
              <a
                href={SITE_CONFIG.phoneHref}
                className="mt-3 inline-flex items-center gap-2 font-mono text-sm font-bold text-accent hover:text-white"
              >
                <Mail className="h-4 w-4" />
                {SITE_CONFIG.phone}
              </a>
            </div>

            <Link
              href={category ? `/categories/${category.slug}` : "/products"}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary transition hover:text-accent-strong"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to {category ? category.name : "All Products"}
            </Link>
          </aside>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="border-t border-border bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-6 text-xl font-bold text-navy">
              Related Spare Parts
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Product FAQs */}
      <div className="border-t border-border bg-surface">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion
            items={faqs}
            heading={`FAQs for ${product.partNumber}`}
          />
        </div>
      </div>
    </>
  );
}
