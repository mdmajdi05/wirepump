/**
 * Unified async catalog service:
 *   1. Fetch products, categories, and brands from the external Catalog Admin API
 *      when CATALOG_API_URL and CATALOG_API_KEY are configured.
 *   2. If the external API is unconfigured, times out, returns an error status,
 *      or returns invalid data, automatically fall back to the local 20k dataset
 *      in data/*.json via lib/data.ts.
 */

import {
  fetchBrandsFromApi,
  fetchBrandsPageFromApi,
  fetchFsgCategoriesFromApi,
  fetchIndustriesFromApi,
  fetchProductBySlugFromApi,
  fetchProductsPageFromApi,
  fetchSiteCategoriesFromApi,
  getCatalogApiConfig,
} from "./catalog-api";
import * as localData from "./data";
import type {
  BrandGroupSummary,
  BrandItem,
  FsgCategory,
  IndustryItem,
  PaginatedProductsResponse,
  Product,
  SiteCategory,
} from "./types";

export type DataSource = "api" | "fallback";

function warnFallback(scope: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.warn(`[catalog-service] External API failed for ${scope}; using local 20k fallback (${message})`);
}

function buildBrandGroupSummaries(brands: BrandItem[]): BrandGroupSummary[] {
  const groups = new Map<
    string,
    {
      group: string;
      brandCount: number;
      partCount: number;
      brands: BrandItem[];
    }
  >();

  for (const brand of brands) {
    const key = brand.group || "Other Brands";
    let entry = groups.get(key);
    if (!entry) {
      entry = { group: key, brandCount: 0, partCount: 0, brands: [] };
      groups.set(key, entry);
    }
    entry.brandCount += 1;
    entry.partCount += brand.count;
    entry.brands.push(brand);
  }

  return [...groups.values()]
    .map((entry) => ({
      group: entry.group,
      brandCount: entry.brandCount,
      partCount: entry.partCount,
      leaders: entry.brands
        .filter(
          (brand) =>
            brand.name.trim().toLowerCase() !== "various" && brand.count >= 50
        )
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
        .slice(0, 3)
        .map((brand) => ({
          name: brand.name,
          slug: brand.slug,
          count: brand.count,
        })),
    }))
    .sort(
      (a, b) =>
        b.partCount - a.partCount ||
        b.brandCount - a.brandCount ||
        a.group.localeCompare(b.group)
    );
}

export async function getSiteCategoriesAsync(): Promise<{
  data: SiteCategory[];
  source: DataSource;
}> {
  const config = getCatalogApiConfig();
  if (config) {
    try {
      const data = await fetchSiteCategoriesFromApi(config);
      if (data.length > 0) return { data, source: "api" };
    } catch (error) {
      warnFallback("siteCategories", error);
    }
  }
  return { data: localData.getSiteCategories(), source: "fallback" };
}

export async function getSiteCategoryBySlugAsync(
  slug: string
): Promise<SiteCategory | undefined> {
  const { data } = await getSiteCategoriesAsync();
  return data.find((c) => c.slug === slug);
}

export async function getBrandsAsync(): Promise<{
  data: BrandItem[];
  source: DataSource;
}> {
  const config = getCatalogApiConfig();
  if (config) {
    try {
      const data = await fetchBrandsFromApi(config);
      if (data.length > 0) return { data, source: "api" };
    } catch (error) {
      warnFallback("brands", error);
    }
  }
  return { data: localData.getBrands(), source: "fallback" };
}

export async function getBrandGroupSummariesAsync(): Promise<BrandGroupSummary[]> {
  const { data, source } = await getBrandsAsync();
  if (source === "fallback") return localData.getBrandGroupSummaries();
  return buildBrandGroupSummaries(data);
}

export async function getFsgCategoriesAsync(): Promise<FsgCategory[]> {
  const config = getCatalogApiConfig();
  if (config) {
    try {
      const data = await fetchFsgCategoriesFromApi(config);
      if (data.length > 0) return data;
    } catch (error) {
      warnFallback("fsgCategories", error);
    }
  }
  return localData.getFsgCategories();
}

export async function getIndustriesAsync(): Promise<IndustryItem[]> {
  const config = getCatalogApiConfig();
  if (config) {
    try {
      const data = await fetchIndustriesFromApi(config);
      if (data.length > 0) return data;
    } catch (error) {
      warnFallback("industries", error);
    }
  }
  return localData.getIndustries();
}

export async function getIndustryBySlugAsync(
  slug: string
): Promise<IndustryItem | undefined> {
  const industries = await getIndustriesAsync();
  return industries.find((i) => i.slug === slug);
}

export async function getCatalogCountsAsync() {
  const config = getCatalogApiConfig();
  const [{ data: siteCategories }, industries, localCounts] = await Promise.all([
    getSiteCategoriesAsync(),
    getIndustriesAsync(),
    Promise.resolve(localData.getCatalogCounts()),
  ]);

  let brandCount = localCounts.brandCount;
  let brandGroupCount = localCounts.brandGroupCount;

  if (config) {
    try {
      const pageRes = await fetchBrandsPageFromApi(config, {
        page: 1,
        pageSize: 12,
      });
      brandCount = pageRes.totalItems;
      brandGroupCount = buildBrandGroupSummaries(pageRes.items).length || 1;
    } catch (error) {
      warnFallback("brandCount", error);
    }
  }

  return {
    siteCategoryCount: siteCategories.length,
    siteCategoryGroupCount: new Set(siteCategories.map((c) => c.group)).size,
    brandCount,
    brandGroupCount,
    industryCount: industries.length,
    productCategoryCount: localCounts.productCategoryCount,
    partCategoryCount: localCounts.partCategoryCount,
    fsgCategoryCount: localCounts.fsgCategoryCount,
  };
}

export interface PaginatedBrandsResponse {
  items: BrandItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  filters: {
    q: string;
  };
}

export async function queryBrandsAsync(params: {
  q?: string;
  page?: number;
  pageSize?: number;
  curatedOnly?: boolean;
}): Promise<{ data: PaginatedBrandsResponse; source: DataSource }> {
  const q = (params.q || "").trim().toLowerCase();
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(Math.max(Number(params.pageSize) || 12, 1), 48);

  // When curatedOnly=true, filter strictly to brands present in data/brands.json
  if (!params.curatedOnly) {
    const config = getCatalogApiConfig();
    if (config) {
      try {
        const res = await fetchBrandsPageFromApi(config, { q, page, pageSize });
        return {
          source: "api",
          data: {
            ...res,
            filters: { q },
          },
        };
      } catch (error) {
        warnFallback("queryBrands", error);
      }
    }
  }

  const allLocal = localData.getBrands();
  const filtered = q
    ? allLocal.filter((b) =>
        `${b.name} ${b.group} ${b.description} ${(b.aliases || []).join(" ")} ${(b.categories || []).join(" ")}`
          .toLowerCase()
          .includes(q)
      )
    : allLocal;
  const sorted = [...filtered].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );
  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    source: "fallback",
    data: {
      items: sorted.slice(start, start + pageSize),
      page: safePage,
      pageSize,
      totalItems,
      totalPages,
      filters: { q },
    },
  };
}

export async function getProductBySlugAsync(slug: string): Promise<{
  product: Product | undefined;
  source: DataSource;
}> {
  const config = getCatalogApiConfig();
  if (config) {
    try {
      const remote = await fetchProductBySlugFromApi(config, slug);
      if (remote) return { product: remote, source: "api" };
      // If external API explicitly returned 404, still check local fallback?
      // Only fall back on failure/unavailability so real 404s stay 404 when API is healthy.
      return { product: undefined, source: "api" };
    } catch (error) {
      warnFallback(`product:${slug}`, error);
    }
  }
  return { product: localData.getProductBySlug(slug), source: "fallback" };
}

export async function queryProductsAsync(params: {
  q?: string;
  category?: string;
  brand?: string;
  page?: number;
  pageSize?: number;
  includeFacets?: boolean;
  curatedOnly?: boolean;
}): Promise<{ data: PaginatedProductsResponse; source: DataSource }> {
  const includeFacets = params.includeFacets !== false;
  const curatedOnly = Boolean(params.curatedOnly);
  const config = getCatalogApiConfig();
  if (config && !curatedOnly) {
    try {
      const pageResult = await fetchProductsPageFromApi(config, params);

      // If filtering by a category returned 0 live API rows, fall back to the
      // local tag-aware dataset so tag-mapped categories do not show 0 products.
      const hasCategoryFilter = Boolean(
        params.category && params.category !== "all"
      );
      if (hasCategoryFilter && pageResult.items.length === 0) {
        const tagAwareFallback = localData.queryProducts(params);
        if (tagAwareFallback.items.length > 0) {
          return {
            source: "fallback",
            data: includeFacets
              ? tagAwareFallback
              : { ...tagAwareFallback, facets: { categories: [], brands: [] } },
          };
        }
      }

      let facets: PaginatedProductsResponse["facets"] = {
        categories: [],
        brands: [],
      };

      if (includeFacets) {
        const [siteCatRes, brandsRes] = await Promise.all([
          getSiteCategoriesAsync(),
          getBrandsAsync(),
        ]);
        const localBundle = localData.getCategoriesBundle();
        facets = {
          categories: [
            ...siteCatRes.data.map((c) => ({
              slug: c.slug,
              name: c.name,
              type: "site" as const,
              aliases: (c.categorySlugs || []).filter((s) => s !== c.slug),
            })),
            ...localBundle.productCategories.map((c) => ({
              slug: `product:${c.id}`,
              name: c.name,
              type: "product" as const,
            })),
            ...localBundle.industries.map((ind) => ({
              slug: `industry:${ind.slug}`,
              name: ind.name,
              type: "industry" as const,
            })),
          ],
          brands: brandsRes.data.map((b) => ({
            slug: localData.getBrandFilterSlug(b),
            name: b.name,
            aliases: b.aliases,
          })),
        };
      }

      return {
        source: "api",
        data: {
          items: pageResult.items,
          page: pageResult.page,
          pageSize: pageResult.pageSize,
          totalItems: pageResult.totalItems,
          totalPages: pageResult.totalPages,
          filters: {
            q: (params.q || "").trim().toLowerCase(),
            category: (params.category || "").trim().toLowerCase(),
            brand: (params.brand || "").trim().toLowerCase(),
          },
          facets,
        },
      };
    } catch (error) {
      warnFallback("queryProducts", error);
    }
  }

  const localRes = localData.queryProducts(params);
  return {
    source: "fallback",
    data: includeFacets
      ? localRes
      : { ...localRes, facets: { categories: [], brands: [] } },
  };
}
