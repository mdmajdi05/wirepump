import fs from "node:fs";
import path from "node:path";
import type {
  BlogPost,
  BrandGroupSummary,
  BrandItem,
  FsgCategory,
  IndustryItem,
  PaginatedProductsResponse,
  Product,
  ProductIndexItem,
  ShardManifest,
  SiteCategory,
  SitemapChunkEntry,
} from "./types";

// JSON content is cached per process; edited content files are picked up on reload.
const DATA_DIR = path.join(process.cwd(), "data");
const SHARDS_DIR = path.join(DATA_DIR, "shards");

interface RawProductCategory {
  id: string;
  name: string;
  slug: string;
  type: string;
  industryIds: string[];
  description: string;
  brandSlugs?: string[];
  partCount: number;
}

interface RawPartCategory {
  id: string;
  name: string;
  slug: string;
  manufacturer: string;
  industryIds: string[];
  categorySlugs?: string[];
  partCount: number;
  description?: string;
}

interface CategoriesBundle {
  fsgCategories: FsgCategory[];
  industries: IndustryItem[];
  productCategories: RawProductCategory[];
  partCategories: RawPartCategory[];
}

let cachedSiteCategories: SiteCategory[] | null = null;
let cachedBrands: BrandItem[] | null = null;
let cachedCategoriesBundle: CategoriesBundle | null = null;
let cachedBlogs: BlogPost[] | null = null;
let cachedIndexLite: ProductIndexItem[] | null = null;
let cachedSlugMap: Record<string, string> | null = null;
let cachedManifest: ShardManifest | null = null;
let cachedSitemapChunks: SitemapChunkEntry[] | null = null;
let cachedBrandLookup: Map<string, BrandItem> | null = null;
let cachedBrandGroupSummaries: BrandGroupSummary[] | null = null;
let cachedIndustryCategories: Map<string, SiteCategory[]> | null = null;
const shardCache = new Map<string, Product[]>();
const productCategoryCache = new Map<string, SiteCategory | undefined>();
const productBrandCache = new Map<string, BrandItem | undefined>();

function readJson<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw) as T;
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

const EXISTING_PUBLIC_IMAGES = new Set<string>(AVAILABLE_CATEGORY_IMAGES);

function resolveCategoryImage(raw: Partial<SiteCategory>, index: number): string {
  const candidate = String(raw.image || "").trim();
  if (candidate && EXISTING_PUBLIC_IMAGES.has(candidate)) {
    return candidate;
  }

  const fullPath = candidate
    ? path.join(process.cwd(), "public", candidate.replace(/^\/+/, ""))
    : "";
  if (candidate && fs.existsSync(fullPath)) {
    EXISTING_PUBLIC_IMAGES.add(candidate);
    return candidate;
  }

  const hay = `${raw.group || ""} ${raw.name || ""} ${raw.icon || ""} ${(raw.categorySlugs || []).join(" ")}`.toLowerCase();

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
  if (hay.includes("turbine") || hay.includes("hot gas") || hay.includes("frame") || hay.includes("lm") || hay.includes("gas")) {
    return "/images/categories/turbine-components.jpg";
  }

  return AVAILABLE_CATEGORY_IMAGES[index % AVAILABLE_CATEGORY_IMAGES.length];
}

export function getSiteCategories(): SiteCategory[] {
  if (!cachedSiteCategories) {
    const raw = readJson<SiteCategory[]>(
      path.join(DATA_DIR, "site-categories.json")
    );
    cachedSiteCategories = raw.map((cat, idx) => ({
      ...cat,
      group: cat.group || "Aviation & Turbine Parts",
      description:
        cat.description ||
        cat.intro ||
        `${cat.name} spare parts available for B2B quotation.`,
      intro: cat.intro || cat.description || "",
      features: Array.isArray(cat.features) ? cat.features : [],
      image: resolveCategoryImage(cat, idx),
    }));
  }
  return cachedSiteCategories;
}

export function getFeaturedSiteCategories(limit = 8): SiteCategory[] {
  return [...getSiteCategories()]
    .sort((a, b) => b.partCount - a.partCount)
    .slice(0, limit);
}

export function getSiteCategoryBySlug(slug: string): SiteCategory | undefined {
  return getSiteCategories().find((c) => c.slug === slug);
}

function normalizeTaxonomyValue(value?: string): string {
  return (value || "").trim().toLowerCase();
}

export function slugifyBrand(name: string): string {
  return String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getRawCategorySlugSet(category: SiteCategory): Set<string> {
  return new Set(
    (category.categorySlugs ?? [])
      .map(normalizeTaxonomyValue)
      .filter(Boolean)
  );
}

function getCategoryAliases(category: SiteCategory): string[] {
  const slug = normalizeTaxonomyValue(category.slug);
  return Array.from(
    new Set(
      (category.categorySlugs ?? [])
        .map(normalizeTaxonomyValue)
        .filter((alias) => alias && alias !== slug)
    )
  );
}

// Stable fallbacks for product records whose sourceCategory is not itself a
// site-category slug (currently only "lm-series" and "accessories", which both
// carry the generic turbine-engine-components product category).
const RAW_CATEGORY_FALLBACK: Record<string, string> = {
  "turbine-engine-components": "turbine-parts",
  "engine-accessories": "mechanical-transmission-bearings",
  "avionics-components": "instrumentation",
  "electrical-components": "electrical-motors",
  "aircraft-consumables": "seals-filters",
  "hydraulic-components": "valves-actuators",
  "fuel-system-components": "fuel-systems",
  "aircraft-engine-parts": "aircraft-spare-parts",
  "hot-stock": "hot-stock",
  "aircraft-spare-parts": "aircraft-spare-parts",
};

export function getSiteCategoryForProduct(product: {
  sourceCategory?: string;
  categorySlug: string;
  category?: string;
  type?: string;
}): SiteCategory | undefined {
  const source = normalizeTaxonomyValue(product.sourceCategory);
  const rawSlug = normalizeTaxonomyValue(product.categorySlug);
  const cacheKey = `${source}::${rawSlug}`;

  if (productCategoryCache.has(cacheKey)) {
    return productCategoryCache.get(cacheKey);
  }

  const siteCategories = getSiteCategories();
  const bySlug = new Map(siteCategories.map((category) => [category.slug, category]));

  // 1. Strongest signal: product.sourceCategory maps directly to a site page slug.
  let category = source ? bySlug.get(source) : undefined;

  // 2. Unmatched sourceCategory: resolve through the product's raw category and
  //    avoid the old first-match bug that sent every raw category to one page.
  if (!category) {
    const exactRaw = bySlug.get(rawSlug);
    if (exactRaw) {
      category = exactRaw;
    } else {
      const fallbackSlug = RAW_CATEGORY_FALLBACK[rawSlug];
      if (fallbackSlug) {
        category = bySlug.get(fallbackSlug);
      }
      if (!category && rawSlug) {
        category = siteCategories.find((candidate) =>
          getRawCategorySlugSet(candidate).has(rawSlug) &&
          candidate.slug !== "aircraft-spare-parts"
        );
      }
    }
  }

  productCategoryCache.set(cacheKey, category);
  return category;
}

export function getRelatedSiteCategories(
  slug: string,
  limit = 4
): SiteCategory[] {
  const siteCategories = getSiteCategories();
  const current = siteCategories.find((c) => c.slug === slug);
  if (!current) return siteCategories.slice(0, limit);

  const currentRawSlugs = getRawCategorySlugSet(current);
  const currentGroup = normalizeTaxonomyValue(current.group);
  const currentMaker = normalizeTaxonomyValue(current.maker);

  const categoryIndustryIds = new Map<string, Set<string>>();
  for (const industry of getIndustries()) {
    for (const category of getSiteCategoriesForIndustry(industry)) {
      let ids = categoryIndustryIds.get(category.slug);
      if (!ids) {
        ids = new Set<string>();
        categoryIndustryIds.set(category.slug, ids);
      }
      ids.add(industry.id);
    }
  }
  const currentIndustryIds = categoryIndustryIds.get(slug) ?? new Set<string>();

  return siteCategories
    .filter((category) => category.slug !== slug)
    .map((category, index) => {
      const candidateRawSlugs = getRawCategorySlugSet(category);
      const rawOverlap = [...candidateRawSlugs].filter((rawSlug) =>
        currentRawSlugs.has(rawSlug)
      ).length;
      const sameGroup =
        currentGroup && normalizeTaxonomyValue(category.group) === currentGroup
          ? 1
          : 0;
      const sameMaker =
        currentMaker && normalizeTaxonomyValue(category.maker) === currentMaker
          ? 1
          : 0;
      const candidateIndustryIds =
        categoryIndustryIds.get(category.slug) ?? new Set<string>();
      const industryOverlap = [...candidateIndustryIds].filter((id) =>
        currentIndustryIds.has(id)
      ).length;
      return {
        category,
        index,
        score:
          rawOverlap * 3 +
          sameGroup * 2 +
          sameMaker * 2 +
          industryOverlap,
      };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.category.partCount - a.category.partCount ||
        a.index - b.index
    )
    .slice(0, limit)
    .map((entry) => entry.category);
}

function buildIndustryCategoriesMap(): Map<string, SiteCategory[]> {
  if (cachedIndustryCategories) return cachedIndustryCategories;

  const siteCategories = getSiteCategories();
  const map = new Map<string, SiteCategory[]>();

  for (const industry of getIndustries()) {
    const platformSlugs = new Set(
      (industry.platformSlugs ?? []).map(normalizeTaxonomyValue)
    );
    const rawCategorySlugs = new Set(
      (industry.categorySlugs ?? []).map(normalizeTaxonomyValue)
    );

    const scored = siteCategories
      .map((category, index) => {
        const platformHit = platformSlugs.has(
          normalizeTaxonomyValue(category.slug)
        );
        const rawOverlap = [...getRawCategorySlugSet(category)].filter(
          (rawSlug) => rawCategorySlugs.has(rawSlug)
        ).length;
        const slugDirect = rawCategorySlugs.has(
          normalizeTaxonomyValue(category.slug)
        );
        return {
          category,
          index,
          platformHit,
          score: (platformHit ? 10 : 0) + rawOverlap + (slugDirect ? 1 : 0),
        };
      })
      .filter((entry) => entry.platformHit || entry.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score ||
          a.index - b.index
      );

    map.set(industry.id, scored.map((entry) => entry.category));
  }

  cachedIndustryCategories = map;
  return map;
}

export function getSiteCategoriesForIndustry(
  industry: IndustryItem,
  limit?: number
): SiteCategory[] {
  const matched = buildIndustryCategoriesMap().get(industry.id) ?? [];
  return typeof limit === "number" ? matched.slice(0, limit) : matched;
}

export function getBlogs(): BlogPost[] {
  if (!cachedBlogs) {
    cachedBlogs = readJson<BlogPost[]>(path.join(DATA_DIR, "blogs.json"));
  }
  return cachedBlogs;
}

export function getBlogBySlug(slug: string): BlogPost | undefined {
  return getBlogs().find((b) => b.slug === slug);
}

function getBrandLookup(): Map<string, BrandItem> {
  if (!cachedBrandLookup) {
    const lookup = new Map<string, BrandItem>();
    for (const brand of getBrands()) {
      const values = [brand.slug, brand.name, ...(brand.aliases ?? [])];
      for (const value of values) {
        const normalized = normalizeTaxonomyValue(value);
        if (!normalized) continue;
        if (!lookup.has(normalized)) lookup.set(normalized, brand);
        const slugified = slugifyBrand(normalized);
        if (slugified && !lookup.has(slugified)) lookup.set(slugified, brand);
      }
    }
    cachedBrandLookup = lookup;
  }
  return cachedBrandLookup;
}

function resolveBrandForProductValue(value?: string): BrandItem | undefined {
  const normalized = normalizeTaxonomyValue(value);
  if (!normalized) return undefined;
  const lookup = getBrandLookup();
  return lookup.get(normalized) ?? lookup.get(slugifyBrand(normalized));
}

export function getBrandsForIndustry(industryId: string): BrandItem[] {
  const bundle = getCategoriesBundle();
  const lookup = getBrandLookup();
  const matchedBrands = new Map<string, BrandItem>();

  for (const partCategory of bundle.partCategories) {
    if (!(partCategory.industryIds ?? []).includes(industryId)) continue;
    for (const rawName of [
      partCategory.manufacturer,
      partCategory.name,
      partCategory.slug,
    ]) {
      const normalized = normalizeTaxonomyValue(rawName);
      if (!normalized) continue;
      const brand = lookup.get(normalized) ?? lookup.get(slugifyBrand(normalized));
      if (brand) matchedBrands.set(brand.id, brand);
    }
  }

  for (const productCategory of bundle.productCategories) {
    if (!(productCategory.industryIds ?? []).includes(industryId)) continue;
    for (const rawSlug of productCategory.brandSlugs ?? []) {
      const normalized = normalizeTaxonomyValue(rawSlug);
      if (!normalized) continue;
      const brand = lookup.get(normalized) ?? lookup.get(slugifyBrand(normalized));
      if (brand) matchedBrands.set(brand.id, brand);
    }
  }

  return [...matchedBrands.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );
}

interface GuideMatchContext {
  slug: string;
  rawSlugs: Set<string>;
  group: string;
}

function buildGuideMatchContext(category: SiteCategory): GuideMatchContext {
  return {
    slug: normalizeTaxonomyValue(category.slug),
    rawSlugs: getRawCategorySlugSet(category),
    group: normalizeTaxonomyValue(category.group),
  };
}

function categoryMatchesGuideTag(
  context: GuideMatchContext,
  tag: string
): boolean {
  const normalizedTag = normalizeTaxonomyValue(tag);
  if (!normalizedTag) return false;
  if (context.slug === normalizedTag || context.rawSlugs.has(normalizedTag)) {
    return true;
  }

  const { slug, rawSlugs, group } = context;

  switch (normalizedTag) {
    case "turbine-engine-components":
      return (
        rawSlugs.has("turbine-engine-components") ||
        group.includes("turbine") ||
        ["turbine-parts", "compressor-parts", "blades-nozzles", "combustion", "transition-pieces"].includes(
          slug
        )
      );
    case "aircraft-engine-parts":
      return (
        rawSlugs.has("aircraft-engine-parts") ||
        slug === "aircraft-spare-parts" ||
        slug === "cross-reference" ||
        group.includes("aircraft turbofan") ||
        group.includes("aircraft turboprop") ||
        ["cfm56", "jt8d", "pt6a", "t56"].includes(slug)
      );
    case "avionics-electronics":
      return (
        rawSlugs.has("avionics-components") ||
        rawSlugs.has("electrical-components") ||
        group.includes("control & monitoring") ||
        ["automation-controls", "instrumentation", "control-systems", "bently-nevada", "ge-modules", "protection-systems"].includes(
          slug
        )
      );
    case "instrumentation-sensors":
      return (
        rawSlugs.has("avionics-components") ||
        group.includes("control & monitoring") ||
        ["instrumentation", "sensors", "bently-nevada", "speed-sensors-tachometers", "analyzer-optics", "analyzer-sample-systems", "control-systems", "ge-modules"].includes(
          slug
        )
      );
    case "valves-actuators":
      return (
        rawSlugs.has("hydraulic-components") ||
        ["valves-actuators", "actuators", "fuel-systems"].includes(slug)
      );
    case "wire-power-distribution":
      return (
        rawSlugs.has("electrical-components") ||
        ["electrical-motors", "heaters-thermal-control", "automation-controls", "control-systems", "ge-modules", "protection-systems", "generator"].includes(
          slug
        )
      );
    case "bearings-transmission":
      return (
        rawSlugs.has("engine-accessories") ||
        ["mechanical-transmission-bearings", "bearings-seals", "turbine-parts", "compressor-parts"].includes(
          slug
        )
      );
    case "fuel-hydraulic-pumps":
      return (
        rawSlugs.has("fuel-system-components") ||
        rawSlugs.has("hydraulic-components") ||
        ["compressor-parts", "fuel-systems", "lube-oil", "valves-actuators", "actuators", "piping-fittings"].includes(
          slug
        )
      );
    default:
      return false;
  }
}

export function getSiteCategoriesForGuide(
  post: BlogPost,
  limit = 4
): SiteCategory[] {
  const tags = post.relatedCategorySlugs ?? [];
  if (tags.length === 0) return getSiteCategories().slice(0, limit);

  return getSiteCategories()
    .map((category, index) => {
      const context = buildGuideMatchContext(category);
      const score = tags.filter((tag) =>
        categoryMatchesGuideTag(context, tag)
      ).length;
      return { category, index, score };
    })
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.category.partCount - a.category.partCount ||
        a.index - b.index
    )
    .slice(0, limit)
    .map((entry) => entry.category);
}

export function getGuidesForSiteCategories(
  categorySlugs: string[],
  limit = 3
): BlogPost[] {
  const selectedCategories = categorySlugs
    .map((slug) => getSiteCategoryBySlug(slug))
    .filter((category): category is SiteCategory => Boolean(category));
  const directSlugs = new Set(
    categorySlugs.map(normalizeTaxonomyValue).filter(Boolean)
  );
  const contexts = selectedCategories.map(buildGuideMatchContext);
  const posts = getBlogs();

  const scored = posts
    .map((post, index) => {
      const tags = post.relatedCategorySlugs ?? [];
      let score = 0;
      for (const tag of tags) {
        const normalizedTag = normalizeTaxonomyValue(tag);
        if (!normalizedTag) continue;
        if (directSlugs.has(normalizedTag)) score += 1;
        if (contexts.some((context) => categoryMatchesGuideTag(context, tag))) {
          score += 1;
        }
      }
      return { post, index, score };
    })
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.post.publishedAt.localeCompare(a.post.publishedAt) ||
        a.index - b.index
    );

  const fallback = [...posts].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );

  return (scored.length > 0
    ? scored.map((entry) => entry.post)
    : fallback
  ).slice(0, limit);
}

export function getCategoriesBundle(): CategoriesBundle {
  if (!cachedCategoriesBundle) {
    cachedCategoriesBundle = readJson<CategoriesBundle>(
      path.join(DATA_DIR, "categories.json")
    );
  }
  return cachedCategoriesBundle;
}

export function getFsgCategories(): FsgCategory[] {
  return getCategoriesBundle().fsgCategories;
}

export function getIndustries(): IndustryItem[] {
  return getCategoriesBundle().industries;
}

export function getIndustryBySlug(slug: string): IndustryItem | undefined {
  return getIndustries().find((i) => i.slug === slug);
}

export function getBrands(): BrandItem[] {
  if (!cachedBrands) {
    const rawBrands = readJson<
      Array<{
        name: string;
        slug?: string;
        group?: string;
        count?: number;
        categories?: string[];
        description?: string;
        aliases?: string[];
        appCounts?: Record<string, number>;
        apps?: string[];
      }>
    >(path.join(DATA_DIR, "brands.json"));

    cachedBrands = rawBrands.map((brand) => {
      const name = String(brand.name || "").trim();
      const slug = slugifyBrand(brand.slug || name);
      return {
        id: slug,
        name,
        slug,
        group: String(brand.group || "Other Brands").trim(),
        count: Number(brand.count) || 0,
        categories: Array.isArray(brand.categories) ? brand.categories : [],
        description: String(brand.description || ""),
        aliases: Array.isArray(brand.aliases) ? brand.aliases : [],
        appCounts:
          brand.appCounts && typeof brand.appCounts === "object"
            ? brand.appCounts
            : {},
        apps: Array.isArray(brand.apps) ? brand.apps : [],
      } satisfies BrandItem;
    });
  }
  return cachedBrands;
}

export function getBrandGroupSummaries(): BrandGroupSummary[] {
  if (!cachedBrandGroupSummaries) {
    const groups = new Map<
      string,
      {
        group: string;
        brandCount: number;
        partCount: number;
        brands: BrandItem[];
      }
    >();

    for (const brand of getBrands()) {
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

    cachedBrandGroupSummaries = [...groups.values()]
      .map((entry) => ({
        group: entry.group,
        brandCount: entry.brandCount,
        partCount: entry.partCount,
        leaders: entry.brands
          .filter(
            (brand) =>
              brand.name.trim().toLowerCase() !== "various" &&
              brand.count >= 50
          )
          .sort(
            (a, b) => b.count - a.count || a.name.localeCompare(b.name)
          )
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
  return cachedBrandGroupSummaries;
}

export function getShardManifest(): ShardManifest {
  if (!cachedManifest) {
    cachedManifest = readJson<ShardManifest>(
      path.join(SHARDS_DIR, "manifest.json")
    );
  }
  return cachedManifest;
}

export function getSitemapChunks(): SitemapChunkEntry[] {
  if (!cachedSitemapChunks) {
    cachedSitemapChunks = readJson<SitemapChunkEntry[]>(
      path.join(SHARDS_DIR, "sitemap-chunks.json")
    );
  }
  return cachedSitemapChunks;
}

export function getSitemapChunkItems(
  file: string
): Array<{ slug: string; updatedAt: string }> {
  const safeName = path.basename(file);
  return readJson<Array<{ slug: string; updatedAt: string }>>(
    path.join(SHARDS_DIR, safeName)
  );
}

export function getProductIndex(): ProductIndexItem[] {
  if (!cachedIndexLite) {
    const raw = readJson<ProductIndexItem[]>(
      path.join(SHARDS_DIR, "index-lite.json")
    );

    cachedIndexLite = raw.map((item) => {
      const category = getSiteCategoryForProduct(item);
      return category
        ? {
            ...item,
            siteCategorySlug: category.slug,
            siteCategoryName: category.name,
          }
        : {
            ...item,
            sourceCategory: item.sourceCategory || "",
            brand: item.brand || "",
          };
    });
  }
  return cachedIndexLite;
}

function getSlugMap(): Record<string, string> {
  if (!cachedSlugMap) {
    cachedSlugMap = readJson<Record<string, string>>(
      path.join(SHARDS_DIR, "slug-map.json")
    );
  }
  return cachedSlugMap;
}

function loadShard(shardName: string): Product[] {
  if (!shardCache.has(shardName)) {
    const safeName = path.basename(shardName);
    const items = readJson<Product[]>(path.join(SHARDS_DIR, safeName));
    shardCache.set(shardName, items);
  }
  return shardCache.get(shardName)!;
}

export function getProductBySlug(slug: string): Product | undefined {
  const map = getSlugMap();
  const shardName = map[slug];
  if (!shardName) return undefined;
  const items = loadShard(shardName);
  return items.find((p) => p.slug === slug);
}

export function getAllProductSlugsForStatic(limit = 64): string[] {
  return getProductIndex()
    .slice(0, limit)
    .map((p) => p.slug);
}

export function getFeaturedProducts(limit = 8): ProductIndexItem[] {
  const all = getProductIndex();
  const countsByCategory = new Map<string, number>();
  const firstByCategory = new Map<string, ProductIndexItem>();

  for (const item of all) {
    const slug = item.siteCategorySlug;
    if (!slug) continue;
    countsByCategory.set(slug, (countsByCategory.get(slug) ?? 0) + 1);
    if (!firstByCategory.has(slug)) {
      firstByCategory.set(slug, item);
    }
  }

  const orderedCategories = [...firstByCategory.keys()].sort(
    (a, b) =>
      (countsByCategory.get(b) ?? 0) - (countsByCategory.get(a) ?? 0) ||
      a.localeCompare(b)
  );

  const picked: ProductIndexItem[] = [];
  const usedIds = new Set<string>();

  for (const slug of orderedCategories) {
    if (picked.length >= limit) break;
    const item = firstByCategory.get(slug);
    if (item && !usedIds.has(item.id)) {
      picked.push(item);
      usedIds.add(item.id);
    }
  }

  for (const item of all) {
    if (picked.length >= limit) break;
    if (!usedIds.has(item.id)) {
      picked.push(item);
      usedIds.add(item.id);
    }
  }

  return picked;
}

export function getRelatedProducts(
  product: Product,
  limit = 4
): ProductIndexItem[] {
  const all = getProductIndex();
  const siteCategory = getSiteCategoryForProduct(product);
  const targetSlug = siteCategory?.slug;
  const rawCategory = normalizeTaxonomyValue(product.categorySlug);

  const sameSite = targetSlug
    ? all.filter(
        (item) =>
          item.slug !== product.slug && item.siteCategorySlug === targetSlug
      )
    : [];
  if (sameSite.length >= limit) return sameSite.slice(0, limit);

  const picked = [...sameSite];
  const used = new Set<string>([product.slug, ...picked.map((p) => p.slug)]);
  for (const item of all) {
    if (picked.length >= limit) break;
    if (used.has(item.slug)) continue;
    if (normalizeTaxonomyValue(item.categorySlug) !== rawCategory) continue;
    picked.push(item);
    used.add(item.slug);
  }
  return picked.slice(0, limit);
}

export function getCatalogCounts() {
  const siteCategories = getSiteCategories();
  const brands = getBrands();
  const categories = getCategoriesBundle();
  const brandGroups = getBrandGroupSummaries();

  return {
    siteCategoryCount: siteCategories.length,
    siteCategoryGroupCount: new Set(siteCategories.map((c) => c.group)).size,
    brandCount: brands.length,
    brandGroupCount: brandGroups.length,
    industryCount: categories.industries.length,
    productCategoryCount: categories.productCategories.length,
    partCategoryCount: categories.partCategories.length,
    fsgCategoryCount: categories.fsgCategories.length,
  };
}

export function getBrandFilterSlug(brand: BrandItem): string {
  return brand.slug || slugifyBrand(brand.name);
}

export function getBrandFilterHref(brand: BrandItem): string {
  return `/products?brand=${encodeURIComponent(getBrandFilterSlug(brand))}`;
}

function getBrandAliases(brand: BrandItem): string[] {
  const canonical = normalizeTaxonomyValue(getBrandFilterSlug(brand));
  const values = new Set<string>();
  for (const value of [brand.slug, brand.name, ...(brand.aliases ?? [])]) {
    const normalized = normalizeTaxonomyValue(value);
    if (!normalized || normalized === canonical) continue;
    values.add(normalized);
    const slugified = slugifyBrand(normalized);
    if (slugified && slugified !== canonical) values.add(slugified);
  }
  return [...values];
}

function resolveProductBrand(
  item: Pick<ProductIndexItem, "brand" | "manufacturer">
): BrandItem | undefined {
  const key = `${normalizeTaxonomyValue(item.brand)}::${normalizeTaxonomyValue(item.manufacturer)}`;
  if (productBrandCache.has(key)) return productBrandCache.get(key);

  let resolved = resolveBrandForProductValue(item.brand);
  if (!resolved) resolved = resolveBrandForProductValue(item.manufacturer);
  productBrandCache.set(key, resolved);
  return resolved;
}

export function queryProducts(params: {
  q?: string;
  category?: string;
  brand?: string;
  page?: number;
  pageSize?: number;
}): PaginatedProductsResponse {
  const q = (params.q || "").trim().toLowerCase();
  const category = (params.category || "").trim().toLowerCase();
  const brandParam = (params.brand || "").trim().toLowerCase();
  const pageSize = Math.min(Math.max(Number(params.pageSize) || 12, 1), 48);

  const all = getProductIndex();
  const siteCategories = getSiteCategories();
  const categoriesBundle = getCategoriesBundle();
  const brands = getBrands();
  const brandLookup = getBrandLookup();

  const matchedProductCategory =
    category.startsWith("product:")
      ? categoriesBundle.productCategories.find(
          (item) => `product:${item.id}` === category
        )
      : undefined;
  const matchedIndustry =
    category.startsWith("industry:")
      ? categoriesBundle.industries.find(
          (item) => `industry:${item.slug}` === category
        )
      : undefined;
  const matchedSiteCategory =
    category && category !== "all" && !matchedProductCategory && !matchedIndustry
      ? siteCategories.find(
          (candidate) => normalizeTaxonomyValue(candidate.slug) === category
        )
      : undefined;
  const rawCategoryFilter =
    category &&
    category !== "all" &&
    !matchedSiteCategory &&
    !matchedProductCategory &&
    !matchedIndustry
      ? category
      : "";

  const matchedIndustryRawSlugs = new Set(
    (matchedIndustry?.categorySlugs ?? []).map(normalizeTaxonomyValue)
  );
  const matchedIndustryPlatformSlugs = new Set(
    (matchedIndustry?.platformSlugs ?? []).map(normalizeTaxonomyValue)
  );
  const matchedSiteCategoryAliases = new Set(
    matchedSiteCategory
      ? [
          normalizeTaxonomyValue(matchedSiteCategory.slug),
          ...(matchedSiteCategory.categorySlugs ?? []).map(normalizeTaxonomyValue),
        ].filter(Boolean)
      : []
  );

  const matchedBrand =
    brandParam && brandParam !== "all"
      ? brandLookup.get(brandParam) ??
        brandLookup.get(slugifyBrand(brandParam))
      : undefined;
  const unknownBrandFilter = brandParam && brandParam !== "all" && !matchedBrand
    ? brandParam
    : "";
  const canonicalBrandFilter = matchedBrand
    ? getBrandFilterSlug(matchedBrand)
    : brandParam;

  const filtered = all.filter((item) => {
    const tagSet = new Set(
      (item.tags ?? []).flatMap((t) => {
        const n = normalizeTaxonomyValue(t);
        const s = slugifyBrand(n);
        return s && s !== n ? [n, s] : n ? [n] : [];
      })
    );

    if (matchedProductCategory) {
      const targetSlug = normalizeTaxonomyValue(matchedProductCategory.slug);
      if (
        normalizeTaxonomyValue(item.categorySlug) !== targetSlug &&
        !tagSet.has(targetSlug)
      ) {
        return false;
      }
    } else if (matchedIndustry) {
      const inRawCategory = matchedIndustryRawSlugs.has(
        normalizeTaxonomyValue(item.categorySlug)
      );
      const inPlatform = matchedIndustryPlatformSlugs.has(
        normalizeTaxonomyValue(item.siteCategorySlug)
      );
      const inTags =
        [...matchedIndustryRawSlugs].some((s) => tagSet.has(s)) ||
        [...matchedIndustryPlatformSlugs].some((s) => tagSet.has(s));
      if (!inRawCategory && !inPlatform && !inTags) return false;
    } else if (matchedSiteCategory) {
      const inPrimary = item.siteCategorySlug === matchedSiteCategory.slug;
      const inTags = [...matchedSiteCategoryAliases].some((s) => tagSet.has(s));
      if (!inPrimary && !inTags) return false;
    } else if (rawCategoryFilter) {
      const rawMatch =
        normalizeTaxonomyValue(item.categorySlug) === rawCategoryFilter ||
        normalizeTaxonomyValue(item.sourceCategory) === rawCategoryFilter ||
        tagSet.has(rawCategoryFilter) ||
        tagSet.has(slugifyBrand(rawCategoryFilter));
      if (!rawMatch) return false;
    }

    if (brandParam && brandParam !== "all") {
      if (matchedBrand) {
        const productBrand = resolveProductBrand(item);
        if (!productBrand || productBrand.id !== matchedBrand.id) return false;
      } else if (unknownBrandFilter) {
        const rawBrandValues = [item.brand, item.manufacturer]
          .map(normalizeTaxonomyValue)
          .filter(Boolean);
        const slugValues = rawBrandValues.map(slugifyBrand);
        if (
          !rawBrandValues.includes(unknownBrandFilter) &&
          !slugValues.includes(slugifyBrand(unknownBrandFilter))
        ) {
          return false;
        }
      }
    }

    if (q) {
      const hay =
        `${item.partNumber} ${item.displayTitle} ${item.shortDescription} ${item.manufacturer} ${item.brand} ${item.nsn} ${item.cage} ${item.category} ${item.sourceCategory} ${item.type}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(Math.max(Number(params.page) || 1, 1), totalPages);
  const start = (page - 1) * pageSize;

  const brandFacets = brands.map((item) => ({
    slug: getBrandFilterSlug(item),
    name: item.name,
    aliases: getBrandAliases(item),
  }));

  const resolvedCategoryFilter = matchedProductCategory
    ? category
    : matchedIndustry
      ? category
      : matchedSiteCategory
        ? matchedSiteCategory.slug
        : rawCategoryFilter || category;

  return {
    items: filtered.slice(start, start + pageSize),
    page,
    pageSize,
    totalItems,
    totalPages,
    filters: {
      q,
      category: resolvedCategoryFilter,
      brand: canonicalBrandFilter,
    },
    facets: {
      categories: [
        ...siteCategories.map((c) => ({
          slug: c.slug,
          name: c.name,
          type: "site" as const,
          aliases: getCategoryAliases(c),
        })),
        ...categoriesBundle.productCategories.map((c) => ({
          slug: `product:${c.id}`,
          name: c.name,
          type: "product" as const,
        })),
        ...categoriesBundle.industries.map((industry) => ({
          slug: `industry:${industry.slug}`,
          name: industry.name,
          type: "industry" as const,
        })),
      ],
      brands: brandFacets,
    },
  };
}

/**
 * Returns normalized slug sets for brands and categories present in the local
 * data/brands.json, data/categories.json, and data/site-categories.json files.
 * Used to filter API responses strictly to the curated local taxonomy.
 */
export function getCuratedTaxonomySets(): {
  brandSlugs: Set<string>;
  categorySlugs: Set<string>;
} {
  const brandSlugs = new Set<string>();
  for (const b of getBrands()) {
    const slug = normalizeTaxonomyValue(getBrandFilterSlug(b));
    if (slug) brandSlugs.add(slug);
    const nameSlug = slugifyBrand(b.name);
    if (nameSlug) brandSlugs.add(nameSlug);
    for (const alias of b.aliases ?? []) {
      const a = slugifyBrand(alias);
      if (a) brandSlugs.add(a);
    }
  }

  const categorySlugs = new Set<string>();
  for (const c of getSiteCategories()) {
    const slug = normalizeTaxonomyValue(c.slug);
    if (slug) categorySlugs.add(slug);
    for (const alias of c.categorySlugs ?? []) {
      const a = normalizeTaxonomyValue(alias);
      if (a) categorySlugs.add(a);
    }
  }
  const bundle = getCategoriesBundle();
  for (const c of bundle.productCategories) {
    const slug = normalizeTaxonomyValue(c.slug);
    if (slug) categorySlugs.add(slug);
  }
  for (const c of bundle.partCategories) {
    const slug = normalizeTaxonomyValue(c.slug);
    if (slug) categorySlugs.add(slug);
  }
  for (const ind of bundle.industries) {
    const slug = normalizeTaxonomyValue(ind.slug);
    if (slug) categorySlugs.add(slug);
  }

  return { brandSlugs, categorySlugs };
}
