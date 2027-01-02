import { Suspense } from "react";
import { getCatalogCountsAsync, queryProductsAsync } from "@/lib/catalog-service";
import { PRODUCTS_FAQS } from "@/lib/faqs";
import { buildWebPageSchema, createPageMetadata } from "@/lib/seo";
import Breadcrumbs from "@/components/Breadcrumbs";
import CatalogBrowser from "@/components/CatalogBrowser";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  title: "Products Catalog | Search Aviation & Turbine Parts",
  description:
    "Search and filter aviation and industrial gas turbine spare parts by category, OEM brand, part number, NSN, or CAGE code. Request B2B quotes from WirePump.",
  path: "/products",
});

export default async function ProductsPage() {
  const [{ data: initialData }, { siteCategoryCount, brandCount }] =
    await Promise.all([
      queryProductsAsync({ page: 1, pageSize: 12 }),
      getCatalogCountsAsync(),
    ]);

  return (
    <>
      <JsonLd
        data={buildWebPageSchema({
          type: "CollectionPage",
          name: "Products Catalog | Search Aviation & Turbine Parts",
          description:
            "Search and filter aviation and industrial gas turbine spare parts by category, OEM brand, part number, NSN, or CAGE code. Request B2B quotes from WirePump.",
          path: "/products",
        })}
      />
      <section className="page-hero py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Products", path: "/products" },
            ]}
          />
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Aviation &amp; Turbine Spare Parts Catalog
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Filter across {siteCategoryCount} category pages and {brandCount} OEM
            brand references. All items are quotation-based — click Request
            Quote to confirm availability, documentation, and pricing.
          </p>
        </div>
      </section>

      <section className="bg-surface py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-border/80 bg-white p-10 text-center text-sm text-muted shadow-soft">
                Loading searchable catalog...
              </div>
            }
          >
            <CatalogBrowser initialData={initialData} />
          </Suspense>
        </div>
      </section>

      <div className="border-t border-border bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <FaqAccordion items={PRODUCTS_FAQS} />
        </div>
      </div>
    </>
  );
}
