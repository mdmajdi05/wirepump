/**
 * Trim local catalog JSON files to exactly 20,000 products and only their
 * corresponding top categories and brands (ranked by product count).
 *
 * Updates in place:
 *   - data/products.json
 *   - data/site-categories.json
 *   - data/categories.json
 *   - data/brands.json
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const TARGET_COUNT = 20_000;

const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
const SITE_CATEGORIES_FILE = path.join(DATA_DIR, "site-categories.json");
const CATEGORIES_FILE = path.join(DATA_DIR, "categories.json");
const BRANDS_FILE = path.join(DATA_DIR, "brands.json");

function norm(value) {
  return String(value ?? "").trim().toLowerCase();
}

function slugify(value) {
  return String(value ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, data, pretty = false) {
  fs.writeFileSync(
    filePath,
    pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data),
    "utf8"
  );
}

console.log("Reading catalog JSON files...");
const products = readJson(PRODUCTS_FILE);
const siteCategories = readJson(SITE_CATEGORIES_FILE);
const categoriesBundle = readJson(CATEGORIES_FILE);
const brands = readJson(BRANDS_FILE);

console.log(
  `Loaded: ${products.length} products, ${siteCategories.length} siteCategories, ${brands.length} brands`
);

// Build lookup maps matching lib/data.ts resolution logic
const siteCategoryBySlug = new Map(siteCategories.map((c) => [norm(c.slug), c]));

const RAW_CATEGORY_FALLBACK = {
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

function resolveSiteCategorySlug(product) {
  const src = norm(product.sourceCategory);
  if (src && siteCategoryBySlug.has(src)) return src;
  const rawSlug = norm(product.categorySlug);
  if (rawSlug && siteCategoryBySlug.has(rawSlug)) return rawSlug;
  if (rawSlug && RAW_CATEGORY_FALLBACK[rawSlug] && siteCategoryBySlug.has(RAW_CATEGORY_FALLBACK[rawSlug])) {
    return RAW_CATEGORY_FALLBACK[rawSlug];
  }
  return src || rawSlug || "";
}

const brandLookup = new Map();
for (const b of brands) {
  for (const v of [b.slug, b.name, ...(b.aliases || [])]) {
    const n = norm(v);
    if (!n) continue;
    if (!brandLookup.has(n)) brandLookup.set(n, b);
    const s = slugify(n);
    if (s && !brandLookup.has(s)) brandLookup.set(s, b);
  }
}

function resolveBrandSlug(product) {
  for (const v of [product.brand, product.manufacturer]) {
    const n = norm(v);
    if (!n) continue;
    const hit = brandLookup.get(n) || brandLookup.get(slugify(n));
    if (hit) return norm(hit.slug || slugify(hit.name));
  }
  return "";
}

// Count total products per site category and per brand across full dataset
const fullCategoryCounts = new Map();
const fullBrandCounts = new Map();
const meta = products.map((p, idx) => {
  const catSlug = resolveSiteCategorySlug(p);
  const brandSlug = resolveBrandSlug(p);
  if (catSlug) fullCategoryCounts.set(catSlug, (fullCategoryCounts.get(catSlug) || 0) + 1);
  if (brandSlug) fullBrandCounts.set(brandSlug, (fullBrandCounts.get(brandSlug) || 0) + 1);
  return { idx, catSlug, brandSlug };
});

// Pick products maximizing combined category + brand product count.
// Only consider products that belong to both a known siteCategory and known brand.
// Sort by (categoryCount + brandCount) descending, preferring products whose
// category and brand are both top-ranked.
const scored = meta
  .filter((m) => m.catSlug && m.brandSlug && siteCategoryBySlug.has(m.catSlug))
  .map((m) => {
    const catCount = fullCategoryCounts.get(m.catSlug) || 0;
    const brandCount = fullBrandCounts.get(m.brandSlug) || 0;
    return { ...m, catCount, brandCount };
  });

// Select top categories & brands by count first:
// Take top 12 site categories and top 25 brands by product count,
// then keep the highest-density products until we hit TARGET_COUNT (20,000).
// If fewer than 20k match, expand greedily by highest (catCount + brandCount).
const topCategories = new Set(
  [...fullCategoryCounts.entries()]
    .filter(([slug]) => siteCategoryBySlug.has(slug))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([slug]) => slug)
);

const topBrands = new Set(
  [...fullBrandCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .map(([slug]) => slug)
);

const bucketBothTop = [];
const bucketEitherTop = [];
const bucketRest = [];

for (const item of scored) {
  const inCat = topCategories.has(item.catSlug);
  const inBrand = topBrands.has(item.brandSlug);
  if (inCat && inBrand) bucketBothTop.push(item);
  else if (inCat || inBrand) bucketEitherTop.push(item);
  else bucketRest.push(item);
}

// Inside bucketBothTop, sort by (brandCount * 1.0 + catCount * 0.5) desc,
// and round-robin across categories inside the top pool so every top category
// is well represented while keeping only the highest-volume brands and categories.
bucketBothTop.sort((a, b) => (b.brandCount + b.catCount) - (a.brandCount + a.catCount) || a.idx - b.idx);
bucketEitherTop.sort((a, b) => (b.brandCount + b.catCount) - (a.brandCount + a.catCount) || a.idx - b.idx);
bucketRest.sort((a, b) => (b.brandCount + b.catCount) - (a.brandCount + a.catCount) || a.idx - b.idx);

const byCat = new Map();
for (const item of bucketBothTop) {
  let list = byCat.get(item.catSlug);
  if (!list) {
    list = [];
    byCat.set(item.catSlug, list);
  }
  list.push(item);
}

const catOrder = [...byCat.keys()].sort(
  (a, b) => (fullCategoryCounts.get(b) || 0) - (fullCategoryCounts.get(a) || 0)
);
const catCursor = new Map(catOrder.map((k) => [k, 0]));
const selectedIndices = new Set();

// Proportional-fairness fill from top categories x top brands
while (selectedIndices.size < TARGET_COUNT) {
  let addedInRound = 0;
  for (const catSlug of catOrder) {
    if (selectedIndices.size >= TARGET_COUNT) break;
    const list = byCat.get(catSlug);
    const cursor = catCursor.get(catSlug);
    if (cursor < list.length) {
      selectedIndices.add(list[cursor].idx);
      catCursor.set(catSlug, cursor + 1);
      addedInRound++;
    }
  }
  if (addedInRound === 0) break;
}

// Fallback fill if bucketBothTop had fewer than TARGET_COUNT
for (const pool of [bucketEitherTop, bucketRest]) {
  for (const item of pool) {
    if (selectedIndices.size >= TARGET_COUNT) break;
    selectedIndices.add(item.idx);
  }
}

const keptProducts = [...selectedIndices]
  .sort((a, b) => a - b)
  .map((idx) => products[idx]);

if (keptProducts.length !== TARGET_COUNT) {
  throw new Error(`Expected ${TARGET_COUNT} products, got ${keptProducts.length}`);
}

// Recompute exact counts from the kept 20,000 products
const keptSiteCatCounts = new Map();
const keptRawCatCounts = new Map();
const keptBrandCounts = new Map();
const keptFsgCounts = new Map();
const keptBrandCats = new Map();

for (const p of keptProducts) {
  const siteSlug = resolveSiteCategorySlug(p);
  if (siteSlug) keptSiteCatCounts.set(siteSlug, (keptSiteCatCounts.get(siteSlug) || 0) + 1);

  const rawSlug = norm(p.categorySlug);
  if (rawSlug) keptRawCatCounts.set(rawSlug, (keptRawCatCounts.get(rawSlug) || 0) + 1);

  const brandSlug = resolveBrandSlug(p);
  if (brandSlug) {
    keptBrandCounts.set(brandSlug, (keptBrandCounts.get(brandSlug) || 0) + 1);
    if (rawSlug) {
      let set = keptBrandCats.get(brandSlug);
      if (!set) {
        set = new Set();
        keptBrandCats.set(brandSlug, set);
      }
      set.add(rawSlug);
    }
  }

  const fsg = String(p.fsg ?? "").trim();
  if (fsg) keptFsgCounts.set(fsg, (keptFsgCounts.get(fsg) || 0) + 1);
}

// Filter site-categories.json
const keptSiteCategories = siteCategories
  .filter((c) => keptSiteCatCounts.has(norm(c.slug)))
  .map((c) => ({
    ...c,
    partCount: keptSiteCatCounts.get(norm(c.slug)) || 0,
  }))
  .sort((a, b) => b.partCount - a.partCount || a.name.localeCompare(b.name));

const keptSiteCatSlugSet = new Set(keptSiteCategories.map((c) => norm(c.slug)));

// Filter brands.json
const keptBrands = brands
  .filter((b) => keptBrandCounts.has(norm(b.slug || slugify(b.name))))
  .map((b) => {
    const slug = norm(b.slug || slugify(b.name));
    const cats = [...(keptBrandCats.get(slug) || [])].sort();
    return {
      ...b,
      count: keptBrandCounts.get(slug) || 0,
      categories: cats,
    };
  })
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

const keptBrandSlugSet = new Set(keptBrands.map((b) => norm(b.slug || slugify(b.name))));
const keptBrandNameSet = new Set(keptBrands.map((b) => norm(b.name)));

// Filter categories.json
const keptProductCategories = (categoriesBundle.productCategories || [])
  .filter((c) => keptRawCatCounts.has(norm(c.slug)))
  .map((c) => ({
    ...c,
    brandSlugs: Array.isArray(c.brandSlugs)
      ? c.brandSlugs.filter((s) => keptBrandSlugSet.has(norm(s)))
      : [],
    partCount: keptRawCatCounts.get(norm(c.slug)) || 0,
  }))
  .sort((a, b) => b.partCount - a.partCount || a.name.localeCompare(b.name));

const keptProductCatSlugSet = new Set(keptProductCategories.map((c) => norm(c.slug)));

const keptPartCategories = (categoriesBundle.partCategories || [])
  .filter((c) => {
    const mfg = norm(c.manufacturer);
    const hasBrand = mfg && (keptBrandNameSet.has(mfg) || keptBrandSlugSet.has(slugify(mfg)));
    const hasCat = Array.isArray(c.categorySlugs) && c.categorySlugs.some((s) => keptSiteCatSlugSet.has(norm(s)) || keptProductCatSlugSet.has(norm(s)));
    return hasBrand || hasCat;
  })
  .map((c) => ({
    ...c,
    categorySlugs: Array.isArray(c.categorySlugs)
      ? c.categorySlugs.filter((s) => keptSiteCatSlugSet.has(norm(s)) || keptProductCatSlugSet.has(norm(s)))
      : [],
  }));

const keptFsgCategories = (categoriesBundle.fsgCategories || [])
  .filter((c) => keptFsgCounts.has(String(c.fsg ?? "").trim()))
  .map((c) => ({
    ...c,
    partCount: keptFsgCounts.get(String(c.fsg ?? "").trim()) || 0,
  }))
  .sort((a, b) => b.partCount - a.partCount || a.name.localeCompare(b.name));

const keptIndustries = (categoriesBundle.industries || [])
  .map((ind) => {
    const matchingCatSlugs = (ind.categorySlugs || []).filter((s) => keptProductCatSlugSet.has(norm(s)));
    const matchingPlatformSlugs = (ind.platformSlugs || []).filter((s) => keptSiteCatSlugSet.has(norm(s)));
    const total = matchingCatSlugs.reduce((sum, s) => sum + (keptRawCatCounts.get(norm(s)) || 0), 0);
    return {
      ...ind,
      categorySlugs: matchingCatSlugs,
      platformSlugs: matchingPlatformSlugs,
      partCount: total,
    };
  })
  .filter((ind) => ind.categorySlugs.length > 0 || ind.platformSlugs.length > 0)
  .sort((a, b) => b.partCount - a.partCount || a.name.localeCompare(b.name));

const keptCategoriesBundle = {
  fsgCategories: keptFsgCategories,
  industries: keptIndustries,
  productCategories: keptProductCategories,
  partCategories: keptPartCategories,
};

// Write updated files
console.log("Writing trimmed JSON files...");
writeJson(PRODUCTS_FILE, keptProducts, false);
writeJson(SITE_CATEGORIES_FILE, keptSiteCategories, true);
writeJson(CATEGORIES_FILE, keptCategoriesBundle, true);
writeJson(BRANDS_FILE, keptBrands, true);

console.log("\n=== TRIM SUMMARY ===");
console.log(`Products:          ${products.length} -> ${keptProducts.length}`);
console.log(`Site Categories:   ${siteCategories.length} -> ${keptSiteCategories.length}`);
console.log(`Brands:            ${brands.length} -> ${keptBrands.length}`);
console.log(`Product Categories:${(categoriesBundle.productCategories || []).length} -> ${keptProductCategories.length}`);
console.log(`Part Categories:   ${(categoriesBundle.partCategories || []).length} -> ${keptPartCategories.length}`);
console.log(`FSG Categories:    ${(categoriesBundle.fsgCategories || []).length} -> ${keptFsgCategories.length}`);
console.log(`Industries:        ${(categoriesBundle.industries || []).length} -> ${keptIndustries.length}`);

console.log("\nKept Site Categories:");
for (const c of keptSiteCategories) {
  console.log(`  - ${c.slug}: ${c.partCount}`);
}

console.log("\nKept Brands:");
for (const b of keptBrands) {
  console.log(`  - ${b.slug} (${b.name}): ${b.count}`);
}
