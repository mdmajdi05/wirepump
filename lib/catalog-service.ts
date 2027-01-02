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
import {
  getCuratedBrandsIndex,
  isBrandFilterAllowedInJs,
  isBrandInCuratedJs,
  isCategoryFilterAllowedInJs,
  isCategoryInCuratedJs,
  isProductAllowedByCuratedJs,
} from "./curated-lists";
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
      if (data.length > 0) {
        return {
          data: data.filter((c) => isCategoryInCuratedJs(c)),
          source: "api",
        };
      }
    } catch (error) {
      warnFallback("siteCategories", error);
    }
  }
  return {
    data: localData.getSiteCategories().filter((c) => isCategoryInCuratedJs(c)),
    source: "fallback",
  };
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
      if (data.length > 0) {
        return {
          data: data.filter((b) => isBrandInCuratedJs(b)),
          source: "api",
        };
      }
    } catch (error) {
      warnFallback("brands", error);
    }
  }
  return {
    data: localData.getBrands().filter((b) => isBrandInCuratedJs(b)),
    source: "fallback",
  };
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

  const curatedBrandsIndex = getCuratedBrandsIndex();
  let brandCount = curatedBrandsIndex
    ? curatedBrandsIndex.entries.length
    : localCounts.brandCount;
  let brandGroupCount = localCounts.brandGroupCount;

  if (config) {
    try {
      const pageRes = await fetchBrandsPageFromApi(config, {
        page: 1,
        pageSize: 12,
      });
      if (!curatedBrandsIndex) {
        brandCount = pageRes.totalItems;
      } else {
        brandCount = Math.min(curatedBrandsIndex.entries.length, pageRes.totalItems);
      }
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

  // When curatedOnly=true, filter strictly to brands present in data/brands.json.
  // Otherwise, fetch from external API and filter against data/brands.js dynamically.
  if (!params.curatedOnly) {
    const config = getCatalogApiConfig();
    if (config) {
      try {
        const res = await fetchBrandsPageFromApi(config, { q, page, pageSize });
        const curatedIndex = getCuratedBrandsIndex();
        const filteredItems = res.items.filter((b) => isBrandInCuratedJs(b));

        // If brands.js matches the full API list (all items on page kept), keep API pagination
        if (
          !curatedIndex ||
          (filteredItems.length === res.items.length &&
            curatedIndex.entries.length >= res.totalItems)
        ) {
          return {
            source: "api",
            data: {
              ...res,
              items: filteredItems,
              filters: { q },
            },
          };
        }

        // If brands were removed from data/brands.js, paginate directly over the
        // curated brands.js list while preserving API enrichment for matching brands
        const matchingEntries = q
          ? curatedIndex.entries.filter(
              (e) =>
                e.name.toLowerCase().includes(q) ||
                e.slug.toLowerCase().includes(q)
            )
          : curatedIndex.entries;

        const apiBySlug = new Map(res.items.map((b) => [b.slug, b]));
        const totalItems = matchingEntries.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
        const safePage = Math.min(page, totalPages);
        const start = (safePage - 1) * pageSize;
        const pageSlice = matchingEntries.slice(start, start + pageSize);

        return {
          source: "api",
          data: {
            items: pageSlice.map((entry, idx) => {
              const apiMatch = apiBySlug.get(entry.slug);
              if (apiMatch) return apiMatch;
              return {
                id: `brand-${entry.slug}-${start + idx}`,
                name: entry.name,
                slug: entry.slug,
                group: "OEM Manufacturers",
                count: 0,
                description: `Reference components and spare parts associated with ${entry.name}.`,
                categories: [],
                aliases: [],
                appCounts: {},
                apps: [],
              };
            }),
            page: safePage,
            pageSize,
            totalItems,
            totalPages,
            filters: { q },
          },
        };
      } catch (error) {
        warnFallback("queryBrands", error);
      }
    }
  }

  const allLocal = localData
    .getBrands()
    .filter((b) => isBrandInCuratedJs(b));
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
      if (remote) {
        return {
          product: isProductAllowedByCuratedJs(remote) ? remote : undefined,
          source: "api",
        };
      }
      // Only fall back on failure/unavailability so real 404s stay 404 when API is healthy.
      return { product: undefined, source: "api" };
    } catch (error) {
      warnFallback(`product:${slug}`, error);
    }
  }
  const localProduct = localData.getProductBySlug(slug);
  return {
    product:
      localProduct && isProductAllowedByCuratedJs(localProduct)
        ? localProduct
        : undefined,
    source: "fallback",
  };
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
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(Math.max(Number(params.pageSize) || 12, 1), 48);

  const emptyResponse = (
    facets: PaginatedProductsResponse["facets"]
  ): PaginatedProductsResponse => ({
    items: [],
    page: 1,
    pageSize,
    totalItems: 0,
    totalPages: 1,
    filters: {
      q: (params.q || "").trim().toLowerCase(),
      category: (params.category || "").trim().toLowerCase(),
      brand: (params.brand || "").trim().toLowerCase(),
    },
    facets,
  });

  // If the requested category or brand was removed from categories.js / brands.js,
  // return an empty result immediately.
  const categoryAllowed =
    !params.category || isCategoryFilterAllowedInJs(params.category);
  const brandAllowed = !params.brand || isBrandFilterAllowedInJs(params.brand);

  const buildDynamicFacets = async (): Promise<
    PaginatedProductsResponse["facets"]
  > => {
    if (!includeFacets) return { categories: [], brands: [] };
    const [siteCatRes, brandsRes] = await Promise.all([
      getSiteCategoriesAsync(),
      getBrandsAsync(),
    ]);
    return {
      categories: siteCatRes.data.map((c) => ({
        slug: c.slug,
        name: c.name,
        type: "site" as const,
        aliases: (c.categorySlugs || []).filter((s) => s !== c.slug),
      })),
      brands: brandsRes.data.map((b) => ({
        slug: localData.getBrandFilterSlug(b),
        name: b.name,
        aliases: b.aliases,
      })),
    };
  };

  if (!categoryAllowed || !brandAllowed) {
    return {
      source: "api",
      data: emptyResponse(await buildDynamicFacets()),
    };
  }

  const config = getCatalogApiConfig();
  if (config && !curatedOnly) {
    try {
      const pageResult = await fetchProductsPageFromApi(config, params);
      const filteredItems = pageResult.items.filter((item) =>
        isProductAllowedByCuratedJs(item)
      );

      // If filtering by a category returned 0 live API rows, fall back to the
      // local tag-aware dataset (still filtered by categories.js and brands.js).
      const hasCategoryFilter = Boolean(
        params.category && params.category !== "all"
      );
      if (hasCategoryFilter && filteredItems.length === 0) {
        const tagAwareFallback = localData.queryProducts(params);
        const filteredFallbackItems = tagAwareFallback.items.filter((item) =>
          isProductAllowedByCuratedJs(item)
        );
        if (filteredFallbackItems.length > 0) {
          return {
            source: "fallback",
            data: {
              ...tagAwareFallback,
              items: filteredFallbackItems,
              facets: await buildDynamicFacets(),
            },
          };
        }
      }

      const facets = await buildDynamicFacets();

      return {
        source: "api",
        data: {
          items: filteredItems,
          page: pageResult.page,
          pageSize: pageResult.pageSize,
          totalItems:
            filteredItems.length === pageResult.items.length
              ? pageResult.totalItems
              : filteredItems.length,
          totalPages:
            filteredItems.length === pageResult.items.length
              ? pageResult.totalPages
              : Math.max(1, Math.ceil(filteredItems.length / pageSize)),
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
  const filteredLocalItems = localRes.items.filter((item) =>
    isProductAllowedByCuratedJs(item)
  );
  return {
    source: "fallback",
    data: {
      ...localRes,
      items: filteredLocalItems,
      facets: includeFacets ? await buildDynamicFacets() : { categories: [], brands: [] },
    },
  };
}
