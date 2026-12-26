import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  FileSearch,
  Inbox,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { getBrandFilterHref, getBrandGroupSummaries, getBrands } from "@/lib/data";
import { BRANDS_FAQS } from "@/lib/faqs";
import { buildDirectorySchema, createPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";
import Breadcrumbs from "@/components/Breadcrumbs";
import BrandGroupSummary from "@/components/BrandGroupSummary";
import BrandsDirectory, {
  type BrandDirectoryItem,
} from "@/components/BrandsDirectory";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import QuoteButton from "@/components/QuoteButton";

export const metadata = createPageMetadata({
  title: "Brands & Manufacturers | WirePump Directory",
  description:
    "Browse OEM brand references across component families for B2B quotation sourcing at WirePump, including GE, Pratt & Whitney, Siemens, Honeywell, ABB, Woodward, and more.",
  path: "/brands",
});

const BRAND_STEPS = [
  {
    step: "01",
    title: "Identify the Manufacturer & Part Number",
    desc: "Note the OEM name printed on the data plate or illustrated parts catalogue, together with the complete part number, dash revision, and equipment model.",
    icon: FileSearch,
  },
  {
    step: "02",
    title: "Filter the Catalog or Send an RFQ",
    desc: "Use a brand card below to filter the catalog, or include the manufacturer reference directly in your written RFQ for parts not shown in the catalog view.",
    icon: BadgeCheck,
  },
  {
    step: "03",
    title: "Confirm Condition & Documentation",
    desc: "Our desk verifies part-number applicability and confirms the quoted condition, available paperwork scope, lead time, and pricing in writing.",
    icon: ShieldCheck,
  },
];

const BRAND_SUPPORT_NOTES = [
  {
    title: "Turbines & Power Generation",
    desc: "Leading manufacturer references — including GE, Pratt & Whitney, and Siemens — span gas turbine hot-section hardware, controls, and balance-of-plant components. Rotating Equipment adds Flender, Milton Roy, and Atlas Copco for drive, pump, and compressor needs.",
  },
  {
    title: "Aircraft Parts, Instrumentation & Controls",
    desc: "The Aircraft Parts group is led by Kapco Valtec, Sullins, and Textron. Instrumentation & Monitoring (Honeywell, AMETEK, Bently Nevada) and Automation & Controls (ABB, Woodward, Allen-Bradley) support monitoring and control-system requirements.",
  },
  {
    title: "Valves, Flow & Electrical",
    desc: "Valves & Flow Control references Swagelok and Metso, while Electrical & Motors covers Chint and Baldor. Documentation scope depends on the specific part and supply channel — state your required release documents in the RFQ for written confirmation.",
  },
];

export default function BrandsPage() {
  const brands = getBrands();
  const brandGroups = getBrandGroupSummaries();

  const brandDirectoryItems: BrandDirectoryItem[] = [...brands]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .map((brand) => ({
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      group: brand.group,
      categories: brand.categories,
      description:
        brand.description ||
        `${brand.name} spare parts referenced for B2B quotation sourcing.`,
      aliases: brand.aliases,
      filterHref: getBrandFilterHref(brand),
    }));

  const groupOptions = brandGroups.map((group) => ({
    group: group.group,
    brandCount: group.brandCount,
  }));

  return (
    <>
      <JsonLd
        data={buildDirectorySchema({
          name: "WirePump Brands & Manufacturers Directory",
          description:
            "Browse OEM brand references organized into brand groups for quotation-based B2B sourcing.",
          path: "/brands",
          items: brandDirectoryItems.map((brand) => ({
            name: brand.name,
            url: `${SITE_CONFIG.url}${brand.filterHref}`,
          })),
        })}
      />
      <section className="page-hero py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Brands", path: "/brands" },
            ]}
          />
          <p className="eyebrow text-accent">Manufacturer References</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Brands &amp; Manufacturers Directory
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
            Select a supported OEM brand reference to filter the catalog
            directly, or send an RFQ referencing the manufacturer and part
            number. All trademarks remain the property of their respective
            owners.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <QuoteButton
              subject="RFQ: OEM Brand Spare Parts"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition duration-200 hover:-translate-y-0.5 hover:bg-accent-hover"
            >
              Request a Brand Quote
              <ArrowRight className="h-3.5 w-3.5" />
            </QuoteButton>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-white/10"
            >
              Browse Full Catalog
            </Link>
          </div>
        </div>
      </section>

      {/* How to use brand references */}
      <section className="border-b border-border bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {BRAND_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative overflow-hidden rounded-2xl border border-border/80 bg-surface/60 p-5 transition duration-300 hover:border-primary/30 hover:bg-white hover:shadow-soft"
                >
                  <span className="pointer-events-none absolute -top-2 -right-1 font-display text-5xl leading-none font-bold text-navy/[0.06]">
                    {item.step}
                  </span>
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

      {/* Brand group summary */}
      <section className="bg-surface py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 max-w-2xl">
            <p className="eyebrow text-accent-strong">Brand Group Summary</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Brand Groups, One Quotation Desk
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Brand references grouped by component family. Explore the leading
              manufacturers in each group, then jump into a filtered catalog
              view.
            </p>
          </div>
          <BrandGroupSummary summaries={brandGroups} />
        </div>
      </section>

      <section className="border-t border-border bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="eyebrow text-accent-strong">Browse by Manufacturer</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              OEM Brand References
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Each card shows the manufacturer reference, brand group, component
              categories, and a direct link to filter the catalog.
            </p>
          </div>
          <BrandsDirectory brands={brandDirectoryItems} groups={groupOptions} />
        </div>
      </section>

      {/* Brand support notes */}
      <section className="border-t border-border bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-accent-strong">Sourcing Capabilities</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Brand &amp; Platform Support Notes
            </h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {BRAND_SUPPORT_NOTES.map((note) => (
              <div
                key={note.title}
                className="rounded-2xl border border-border/80 bg-surface/60 p-6 shadow-soft"
              >
                <h3 className="text-base font-bold text-navy">{note.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  {note.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border/80 bg-gradient-to-br from-navy-deep via-navy to-primary/80 p-6 text-white shadow-card sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-bold">
                Manufacturer Not Listed?
              </h3>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-300">
                Our sourcing network handles additional aerospace and energy
                brands, including discontinued lines. Send the manufacturer
                name and part number to{" "}
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="font-mono font-semibold text-accent hover:text-white"
                >
                  {SITE_CONFIG.email}
                </a>
                . For general directory questions, email{" "}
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
              href="/request-a-quote"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-navy-deep shadow-glow transition hover:bg-accent-hover"
            >
              Submit RFQ
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <p className="mt-6 flex items-start gap-2 rounded-xl border border-border/80 bg-surface px-4 py-3 text-xs leading-relaxed text-muted">
            <Inbox className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              <Mail className="-mt-0.5 mr-1 inline h-3.5 w-3.5 text-primary" />
              Disclaimer: WirePump is an independent B2B quotation-based
              sourcing company. Brand names, model designations, and
              manufacturer trademarks are listed strictly for part
              identification and buyer reference.
            </span>
          </p>
        </div>
      </section>

      <div className="border-t border-border bg-surface">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion items={BRANDS_FAQS} />
        </div>
      </div>
    </>
  );
}
