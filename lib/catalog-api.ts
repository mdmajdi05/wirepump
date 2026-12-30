/**
 * Server-only client for the external Catalog Admin REST API (/api/v1/*).
 *
 * Authentication: Authorization: Bearer <CATALOG_API_KEY>
 * Read-only GET endpoints with pagination, timeout, and short-TTL caching
 * to stay well within the default 120 req/min per-token rate limit.
 *
 * Quotation-based B2B: strips unitPrice, currency, and quantityAvailable
 * from mapped product payloads.
 */

import type {
  BrandItem,
  FsgCategory,
  IndustryItem,
  Product,
  ProductIndexItem,
  SiteCategory,
} from "./types";

interface ExternalPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ExternalListResponse<T> {
  data: T[];
  pagination: ExternalPagination;
}

interface ExternalProduct {
  id: string;
  partNumber: string;
  slug: string;
  shortDescription: string;
  displayTitle?: string | null;
  description?: string | null;
  nsn?: string | null;
  cage?: string | null;
  fsg?: string | null;
  fsc?: string | null;
  type?: string | null;
  typeSlug?: string | null;
  condition?: string | null;
  stockStatus?: string | null;
  datasheetUrl?: string | null;
  imageUrl?: string | null;
  crossReferences?: string[];
  tags?: string[];
  specifications?: Record<string, string | string[] | undefined> | null;
  manufacturer?: string | null;
  brand?: string | null;
  category?: string | null;
  categorySlug?: string | null;
  sourceCategory?: string | null;
  updatedAt?: string;
  createdAt?: string;
  aliases?: string[];
  keywords?: string;
  recordDescription?: string | null;
}

interface ExternalCategory {
  id: string;
  kind?: "SITE" | "PRODUCT" | "PART" | "FSG" | "INDUSTRY";
  name: string;
  slug: string;
  group?: string | null;
  description?: string | null;
  longDescription?: string | null;
  icon?: string | null;
  image?: string | null;
  features?: string[];
  clients?: string[];
  fsg?: string | null;
  fsc?: string | null;
  manufacturer?: string | null;
  brand?: string | null;
  partCount?: number | null;
  productCount?: number | null;
  industries?: string[];
  sortOrder?: number;
}

interface ExternalBrand {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  productCount?: number | null;
  count?: number | null;
  group?: string | null;
  categories?: string[];
  aliases?: string[];
}

export interface CatalogApiConfig {
  baseUrl: string;
  apiKey: string;
  timeoutMs: number;
  cacheTtlMs: number;
}

const DEFAULT_TIMEOUT_MS = 12_000;
const DEFAULT_CACHE_TTL_MS = 60_000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const MAX_CACHE_ENTRIES = 500;
const responseCache = new Map<string, CacheEntry<unknown>>();
const inFlightRequests = new Map<string, Promise<unknown>>();

export function getCatalogApiConfig(): CatalogApiConfig | null {
  const rawUrl = (process.env.CATALOG_API_URL || "").trim().replace(/\/+$/, "");
  const apiKey = (process.env.CATALOG_API_KEY || "").trim();
  if (!rawUrl || !apiKey) return null;

  const timeoutMs = Math.max(
    500,
    Number(process.env.CATALOG_API_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS
  );
  const cacheTtlMs = Math.max(
    0,
    Number(process.env.CATALOG_API_CACHE_TTL_MS) || DEFAULT_CACHE_TTL_MS
  );

  return { baseUrl: rawUrl, apiKey, timeoutMs, cacheTtlMs };
}

function getCached<T>(key: string): T | undefined {
  const entry = responseCache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return undefined;
  }
  // LRU promotion: move recently accessed entry to the end
  responseCache.delete(key);
  responseCache.set(key, entry);
  return entry.value as T;
}

function setCached<T>(key: string, value: T, ttlMs: number): void {
  if (ttlMs <= 0) return;
  const now = Date.now();
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    // First prune expired entries
    for (const [k, v] of responseCache) {
      if (now > v.expiresAt) responseCache.delete(k);
    }
    // Then evict least-recently-used entries if still full
    while (responseCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = responseCache.keys().next().value;
      if (!oldestKey) break;
      responseCache.delete(oldestKey);
    }
  }
  responseCache.set(key, { value, expiresAt: now + ttlMs });
}

export function clearCatalogApiCache(): void {
  responseCache.clear();
  inFlightRequests.clear();
}

function slugify(value: string): string {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function apiGet<T>(
  config: CatalogApiConfig,
  apiPath: string,
  params?: Record<string, string | number | undefined>,
  cacheTtlOverrideMs?: number
): Promise<T> {
  const url = new URL(`${config.baseUrl}${apiPath}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && String(value).trim() !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const cacheKey = url.toString();
  const cached = getCached<T>(cacheKey);
  if (cached !== undefined) return cached;

  // Coalesce identical concurrent requests to avoid thundering-herd spikes
  const existing = inFlightRequests.get(cacheKey);
  if (existing) return existing as Promise<T>;

  const requestPromise = (async () => {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(config.timeoutMs),
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Catalog API ${response.status} for ${apiPath}`);
    }

    const json = (await response.json()) as T;
    setCached(cacheKey, json, cacheTtlOverrideMs ?? config.cacheTtlMs);
    return json;
  })();

  inFlightRequests.set(cacheKey, requestPromise);
  try {
    return await requestPromise;
  } finally {
    inFlightRequests.delete(cacheKey);
  }
}

async function fetchAllPages<T>(
  config: CatalogApiConfig,
  apiPath: string,
  params?: Record<string, string | number | undefined>,
  maxPages = 20,
  cacheTtlOverrideMs?: number
): Promise<T[]> {
  const limit = 100; // Catalog Admin max limit per request
  const first = await apiGet<ExternalListResponse<T>>(
    config,
    apiPath,
    {
      ...params,
      page: 1,
      limit,
    },
    cacheTtlOverrideMs
  );

  if (!Array.isArray(first?.data) || !first?.pagination) {
    throw new Error(`Invalid list response from ${apiPath}`);
  }

  const results: T[] = [...first.data];
  const totalPages = Math.min(first.pagination.totalPages || 1, maxPages);

  for (let page = 2; page <= totalPages; page++) {
    const next = await apiGet<ExternalListResponse<T>>(
      config,
      apiPath,
      {
        ...params,
        page,
        limit,
      },
      cacheTtlOverrideMs
    );
    if (Array.isArray(next?.data)) {
      results.push(...next.data);
    }
  }

  return results;
}

function mapExternalProduct(raw: ExternalProduct): Product {
  const manufacturer = raw.manufacturer || raw.brand || "Various";
  const categorySlug = raw.categorySlug || raw.category || "";
  const shortDescription = raw.shortDescription || raw.partNumber;
  const displayTitle = raw.displayTitle || shortDescription;
  const description = raw.description || shortDescription;

  // Deliberately omit unitPrice, currency, and quantityAvailable (quotation-only B2B)
  return {
    id: raw.id,
    nsn: raw.nsn || undefined,
    cage: raw.cage || undefined,
    partNumber: raw.partNumber,
    description,
    shortDescription,
    fsg: raw.fsg || undefined,
    fsc: raw.fsc || undefined,
    category: raw.category || categorySlug,
    categorySlug,
    sourceCategory: raw.sourceCategory || categorySlug || undefined,
    manufacturer,
    brand: manufacturer,
    manufacturerSlug: slugify(manufacturer),
    condition: raw.condition || undefined,
    stockStatus: raw.stockStatus || undefined,
    crossReferences: Array.isArray(raw.crossReferences) ? raw.crossReferences : [],
    specifications: raw.specifications || undefined,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    createdAt: raw.createdAt || undefined,
    updatedAt: raw.updatedAt || undefined,
    slug: raw.slug,
    typeSlug: raw.typeSlug || undefined,
    type: raw.type || undefined,
    displayTitle,
    aliases: Array.isArray(raw.aliases) ? raw.aliases : undefined,
    keywords: raw.keywords || undefined,
    recordDescription: raw.recordDescription || description,
    imageUrl: raw.imageUrl || undefined,
  };
}

function mapExternalProductToIndex(raw: ExternalProduct): ProductIndexItem {
  const mapped = mapExternalProduct(raw);
  return {
    id: mapped.id,
    slug: mapped.slug,
    partNumber: mapped.partNumber,
    displayTitle: mapped.displayTitle,
    shortDescription: mapped.shortDescription,
    categorySlug: mapped.categorySlug,
    category: mapped.category,
    sourceCategory: mapped.sourceCategory || mapped.categorySlug,
    brand: mapped.brand || mapped.manufacturer,
    manufacturer: mapped.manufacturer,
    type: mapped.type || "",
    nsn: mapped.nsn || "",
    cage: mapped.cage || "",
    fsg: mapped.fsg || "",
    condition: mapped.condition || "",
    tags: mapped.tags || [],
    shard: "api",
    updatedAt: mapped.updatedAt || "",
    siteCategorySlug: mapped.sourceCategory || mapped.categorySlug || undefined,
    siteCategoryName: mapped.category || undefined,
  };
}

const AVAILABLE_CATEGORY_IMAGES = [
  "/images/categories/aircraft-engine-parts.jpg",
  "/images/categories/turbine-components.jpg",
  "/images/categories/fuel-hydraulic-pumps.svg",
  "/images/categories/wire-harness-power.jpg",
  "/images/categories/avionics-electronics.jpg",
  "/images/categories/valves-actuators.jpg",
  "/images/categories/bearings-transmission.svg",
  "/images/categories/instrumentation-sensors.svg",
] as const;

const EXISTING_IMAGE_SET = new Set<string>(AVAILABLE_CATEGORY_IMAGES);

function resolveExternalCategoryImage(raw: ExternalCategory): string {
  const candidate = String(raw.image || "").trim();
  if (candidate && (candidate.startsWith("http://") || candidate.startsWith("https://") || EXISTING_IMAGE_SET.has(candidate))) {
    return candidate;
  }

  const hay = `${raw.group || ""} ${raw.name || ""} ${raw.slug || ""} ${raw.icon || ""}`.toLowerCase();
  if (hay.includes("fuel") || hay.includes("hydraulic") || hay.includes("pump") || hay.includes("oil")) {
    return "/images/categories/fuel-hydraulic-pumps.svg";
  }
  if (hay.includes("wire") || hay.includes("harness") || hay.includes("electrical") || hay.includes("connector") || hay.includes("power")) {
    return "/images/categories/wire-harness-power.jpg";
  }
  if (hay.includes("avionics") || hay.includes("electronic") || hay.includes("control") || hay.includes("test")) {
    return "/images/categories/avionics-electronics.jpg";
  }
  if (hay.includes("valve") || hay.includes("actuator")) {
    return "/images/categories/valves-actuators.jpg";
  }
  if (hay.includes("bearing") || hay.includes("rotating") || hay.includes("transmission") || hay.includes("gear")) {
    return "/images/categories/bearings-transmission.svg";
  }
  if (hay.includes("sensor") || hay.includes("instrument") || hay.includes("monitoring") || hay.includes("probe")) {
    return "/images/categories/instrumentation-sensors.svg";
  }
  if (hay.includes("aircraft") || hay.includes("turbofan") || hay.includes("turboprop") || hay.includes("airframe") || hay.includes("consumable")) {
    return "/images/categories/aircraft-engine-parts.jpg";
  }
  return "/images/categories/turbine-components.jpg";
}

function mapExternalSiteCategory(raw: ExternalCategory): SiteCategory {
  const count = Number(raw.productCount ?? raw.partCount ?? 0);
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    group: raw.group || "Aviation & Turbine Parts",
    description:
      raw.description || `${raw.name} spare parts available for B2B quotation.`,
    intro: raw.description || "",
    longDescription: raw.longDescription || undefined,
    partCount: Number.isFinite(count) ? count : 0,
    image: resolveExternalCategoryImage(raw),
    icon: raw.icon || "layers",
    features: Array.isArray(raw.features) ? raw.features : [],
    categorySlugs: [raw.slug],
  };
}

function mapExternalFsgCategory(raw: ExternalCategory): FsgCategory {
  return {
    id: raw.id,
    name: raw.name,
    fsg: raw.fsg || "",
    fsc: raw.fsc || "",
    description: raw.description || "",
    icon: raw.icon || "layers",
    partCount: Number(raw.productCount ?? raw.partCount ?? 0),
  };
}

function mapExternalIndustry(raw: ExternalCategory): IndustryItem {
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    icon: raw.icon || "layers",
    description: raw.description || "",
    longDescription: raw.longDescription || raw.description || "",
    partCount: Number(raw.productCount ?? raw.partCount ?? 0),
    keyParts: Array.isArray(raw.features) ? raw.features : [],
    categorySlugs: [],
    platformSlugs: [],
  };
}

function mapExternalBrand(raw: ExternalBrand): BrandItem {
  const slug = raw.slug || slugify(raw.name);
  const count = Number(raw.productCount ?? raw.count ?? 0);
  return {
    id: raw.id || slug,
    name: raw.name,
    slug,
    group: raw.group || "Other Brands",
    count: Number.isFinite(count) ? count : 0,
    categories: Array.isArray(raw.categories) ? raw.categories : [],
    description: raw.description || "",
    aliases: Array.isArray(raw.aliases) ? raw.aliases : [],
    appCounts: {},
    apps: [],
  };
}

export async function fetchProductsPageFromApi(
  config: CatalogApiConfig,
  params: {
    q?: string;
    category?: string;
    brand?: string;
    page?: number;
    pageSize?: number;
  }
): Promise<{
  items: ProductIndexItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}> {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(Math.max(Number(params.pageSize) || 12, 1), 100);
  const rawCategory = (params.category || "").trim();
  const normalizedCategory =
    rawCategory === "all" ||
    rawCategory.startsWith("product:") ||
    rawCategory.startsWith("industry:")
      ? undefined
      : rawCategory || undefined;
  const rawBrand = (params.brand || "").trim();
  const normalizedBrand = rawBrand === "all" ? undefined : rawBrand || undefined;

  const normalizedQ = (params.q || "").trim().toLowerCase() || undefined;

  const res = await apiGet<ExternalListResponse<ExternalProduct>>(
    config,
    "/api/v1/products",
    {
      page,
      limit,
      q: normalizedQ,
      category: normalizedCategory,
      brand: normalizedBrand,
    }
  );

  if (!Array.isArray(res?.data) || !res?.pagination) {
    throw new Error("Invalid products response from external API");
  }

  return {
    items: res.data.map(mapExternalProductToIndex),
    page: res.pagination.page || page,
    pageSize: res.pagination.limit || limit,
    totalItems: res.pagination.total ?? res.data.length,
    totalPages: Math.max(1, res.pagination.totalPages || 1),
  };
}

export async function fetchProductBySlugFromApi(
  config: CatalogApiConfig,
  idOrSlug: string
): Promise<Product | null> {
  const url = `${config.baseUrl}/api/v1/products/${encodeURIComponent(idOrSlug)}`;
  const cached = getCached<Product | null>(url);
  if (cached !== undefined) return cached;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(config.timeoutMs),
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Catalog API ${response.status} for product ${idOrSlug}`);
  }

  const body = (await response.json()) as ExternalProduct | { data?: ExternalProduct };
  const raw = "data" in body && body.data ? body.data : (body as ExternalProduct);
  if (!raw?.partNumber || !raw?.slug) {
    throw new Error("Invalid product detail response from external API");
  }

  const mapped = mapExternalProduct(raw);
  setCached(url, mapped, config.cacheTtlMs);
  return mapped;
}

export async function fetchCategoriesFromApi(
  config: CatalogApiConfig,
  kind?: "SITE" | "PRODUCT" | "PART" | "FSG" | "INDUSTRY"
): Promise<ExternalCategory[]> {
  const facetTtlMs = Math.max(config.cacheTtlMs, 300_000);
  return fetchAllPages<ExternalCategory>(
    config,
    "/api/v1/categories",
    { kind },
    20,
    facetTtlMs
  );
}

export async function fetchSiteCategoriesFromApi(
  config: CatalogApiConfig
): Promise<SiteCategory[]> {
  const rows = await fetchCategoriesFromApi(config, "SITE");
  // If the server returns typed records, keep only SITE (or untyped records).
  const siteRows = rows.filter((r) => !r.kind || r.kind === "SITE");
  return siteRows.map(mapExternalSiteCategory);
}

export async function fetchFsgCategoriesFromApi(
  config: CatalogApiConfig
): Promise<FsgCategory[]> {
  const rows = await fetchCategoriesFromApi(config, "FSG");
  // Only accept rows that actually represent FSG records (avoid mis-mapping untyped SITE categories).
  const fsgRows = rows.filter(
    (r) => r.kind === "FSG" || (r.kind === undefined && Boolean(r.fsg && r.fsc))
  );
  return fsgRows.map(mapExternalFsgCategory);
}

export async function fetchIndustriesFromApi(
  config: CatalogApiConfig
): Promise<IndustryItem[]> {
  const rows = await fetchCategoriesFromApi(config, "INDUSTRY");
  // Only accept rows explicitly marked as INDUSTRY so untyped categories don't overwrite local industries.
  const industryRows = rows.filter((r) => r.kind === "INDUSTRY");
  return industryRows.map(mapExternalIndustry);
}

export async function fetchBrandsPageFromApi(
  config: CatalogApiConfig,
  params: {
    q?: string;
    page?: number;
    pageSize?: number;
  }
): Promise<{
  items: BrandItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}> {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(Math.max(Number(params.pageSize) || 12, 1), 100);
  const normalizedQ = (params.q || "").trim().toLowerCase() || undefined;
  const facetTtlMs = Math.max(config.cacheTtlMs, 300_000);

  const res = await apiGet<ExternalListResponse<ExternalBrand>>(
    config,
    "/api/v1/brands",
    { page, limit, q: normalizedQ },
    facetTtlMs
  );

  if (!Array.isArray(res?.data) || !res?.pagination) {
    throw new Error("Invalid brands response from external API");
  }

  return {
    items: res.data.map(mapExternalBrand),
    page: res.pagination.page || page,
    pageSize: res.pagination.limit || limit,
    totalItems: res.pagination.total ?? res.data.length,
    totalPages: Math.max(1, res.pagination.totalPages || 1),
  };
}

export async function fetchBrandsFromApi(
  config: CatalogApiConfig
): Promise<BrandItem[]> {
  // Fetch first page (up to 100 brands) safely so we never exceed the 120 req/min
  // rate limit or silently truncate when the external API holds 13,000+ brands.
  // Use fetchBrandsPageFromApi() for full server-side pagination on /brands.
  const pageRes = await fetchBrandsPageFromApi(config, { page: 1, pageSize: 100 });
  return pageRes.items;
}
