/**
 * WirePump Unified Data Sharding Script
 *
 * Shards local frontend JSON datasets for scalable, fast server/API reads (50,000+ SKUs):
 *   1. data/products.json        -> data/shards/products-XXX.json, index-lite.json, slug-map.json,
 *                                   sitemap-products-XXX.json, sitemap-chunks.json
 *   2. data/categories.json      -> data/shards/categories/ (fsg, industries, productCategories, partCategories)
 *   3. data/site-categories.json -> data/shards/site-categories/ (site-categories-XXX.json, index.json, slug-map.json)
 *   4. data/brands.json          -> data/shards/brands/ (brands-XXX.json, index.json, slug-map.json)
 *   5. data/blogs.json           -> referenced for sitemap chunk counts
 *   6. data/shards/manifest.json -> Unified metadata manifest
 *
 * Numbered sitemap child chunks:
 *   0.xml static pages, 1.xml categories, 2.xml industries, 3.xml blog posts,
 *   4.xml+ product chunks (all safely under the 50,000 URL limit).
 *
 * Strictly quotation-based B2B: strips unitPrice, currency, and quantityAvailable from product shards.
 *
 * Usage:
 *   npm run shard
 *   SHARD_SIZE=500 CATEGORY_SHARD_SIZE=50 SITEMAP_CHUNK_SIZE=45000 npm run shard
 */

/* eslint-disable @typescript-eslint/no-require-imports -- Node CommonJS build script (package.json has no "type": "module") */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const SHARDS_DIR = path.join(DATA_DIR, "shards");

const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
const CATEGORIES_FILE = path.join(DATA_DIR, "categories.json");
const SITE_CATEGORIES_FILE = path.join(DATA_DIR, "site-categories.json");
const BRANDS_FILE = path.join(DATA_DIR, "brands.json");
const BLOGS_FILE = path.join(DATA_DIR, "blogs.json");

const SHARD_SIZE = Math.max(1, Number(process.env.SHARD_SIZE || 1000));
const CATEGORY_SHARD_SIZE = Math.max(1, Number(process.env.CATEGORY_SHARD_SIZE || 50));
const BRAND_SHARD_SIZE = Math.max(1, Number(process.env.BRAND_SHARD_SIZE || 100));
const SITEMAP_CHUNK_SIZE = Math.max(1, Number(process.env.SITEMAP_CHUNK_SIZE || 45000));

const STATIC_SITEMAP_URL_COUNT = 12;
const FIXED_SITEMAP_CHUNK_COUNT = 4; // static, categories, industries, blog

function readJsonSafe(filePath, fallback = null) {
  if (!fs.existsSync(filePath)) return fallback;
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw);
}

function writeJson(filePath, data, pretty = false) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(
    filePath,
    pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data),
    "utf8"
  );
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function shardArray(items, chunkSize, outDir, prefix) {
  fs.mkdirSync(outDir, { recursive: true });
  const shards = [];
  const slugMap = {};

  for (let i = 0; i < items.length; i += chunkSize) {
    const slice = items.slice(i, i + chunkSize);
    const shardIndex = Math.floor(i / chunkSize);
    const fileName = `${prefix}-${String(shardIndex).padStart(3, "0")}.json`;
    writeJson(path.join(outDir, fileName), slice, false);

    for (const item of slice) {
      const key = item.slug || slugify(item.name || item.id);
      if (key) slugMap[key] = fileName;
    }

    shards.push({ file: fileName, count: slice.length });
  }

  return { shards, slugMap };
}

function sanitizeProduct(raw, fallbackIndex) {
  // Strictly quotation-based B2B: remove pricing and stock quantities
  const {
    unitPrice: _unitPrice,
    currency: _currency,
    quantityAvailable: _quantityAvailable,
    ...rest
  } = raw;

  const baseSlug = slugify(raw.slug || raw.partNumber || raw.id || `part-${fallbackIndex}`);

  return {
    ...rest,
    imageUrl: "", // Products use icons instead of images
    slug: baseSlug,
    categorySlug: slugify(raw.categorySlug || raw.category || "general"),
    sourceCategory: String(raw.sourceCategory || raw.categorySlug || "").trim(),
    brand: String(raw.brand || "").trim(),
    manufacturer: String(raw.manufacturer || "Various").trim(),
    displayTitle: String(raw.displayTitle || raw.shortDescription || raw.partNumber || "").trim(),
    shortDescription: String(raw.shortDescription || raw.displayTitle || "").trim(),
    description: String(raw.description || raw.recordDescription || "").trim(),
    partNumber: String(raw.partNumber || raw.id || "").trim(),
  };
}

function processProducts() {
  const parsed = readJsonSafe(PRODUCTS_FILE);
  if (!parsed) {
    console.warn(`[shard-script] Skipping products (file not found: ${PRODUCTS_FILE})`);
    return {
      shardCount: 0,
      sitemapChunks: [],
      categories: [],
      sourceCategories: [],
      totalProducts: 0,
    };
  }

  const rawList = Array.isArray(parsed) ? parsed : parsed.products || [];
  if (!Array.isArray(rawList) || rawList.length === 0) {
    console.warn("[shard-script] No product records found in data/products.json");
    return {
      shardCount: 0,
      sitemapChunks: [],
      categories: [],
      sourceCategories: [],
      totalProducts: 0,
    };
  }

  const seenSlugs = new Set();
  const categorySet = new Set();
  const sourceCategorySet = new Set();
  const cleaned = [];

  for (let i = 0; i < rawList.length; i++) {
    const product = sanitizeProduct(rawList[i], i + 1);
    if (!product.slug || seenSlugs.has(product.slug)) {
      product.slug = `${product.slug || "part"}-${slugify(product.id || i + 1)}`;
    }
    seenSlugs.add(product.slug);
    categorySet.add(product.categorySlug);
    if (product.sourceCategory) sourceCategorySet.add(product.sourceCategory);
    cleaned.push(product);
  }

  const indexLite = [];
  const slugMap = {};
  const productShards = [];
  const nowIso = new Date().toISOString();

  for (let i = 0; i < cleaned.length; i += SHARD_SIZE) {
    const slice = cleaned.slice(i, i + SHARD_SIZE);
    const shardIndex = Math.floor(i / SHARD_SIZE);
    const shardName = `products-${String(shardIndex).padStart(3, "0")}.json`;
    writeJson(path.join(SHARDS_DIR, shardName), slice, false);

    for (const p of slice) {
      slugMap[p.slug] = shardName;
      indexLite.push({
        id: p.id,
        slug: p.slug,
        partNumber: p.partNumber,
        displayTitle: p.displayTitle,
        shortDescription: p.shortDescription,
        categorySlug: p.categorySlug,
        category: p.category || "",
        sourceCategory: p.sourceCategory,
        brand: p.brand,
        manufacturer: p.manufacturer,
        type: p.type || p.category || "",
        nsn: p.nsn || "",
        cage: p.cage || "",
        fsg: p.fsg || "",
        condition: p.condition || "Confirm on RFQ",
        tags: Array.isArray(p.tags) ? p.tags : [],
        shard: shardName,
        updatedAt: p.updatedAt || p.createdAt || nowIso,
      });
    }

    productShards.push({ file: shardName, count: slice.length });
  }

  writeJson(path.join(SHARDS_DIR, "index-lite.json"), indexLite, false);
  writeJson(path.join(SHARDS_DIR, "slug-map.json"), slugMap, false);

  // Chunked product sitemaps (stay safely under Google's 50,000 URL limit).
  // Each item carries a full ISO timestamp so the child sitemap renders precise <lastmod>.
  const productSitemapChunks = [];
  for (let i = 0; i < cleaned.length; i += SITEMAP_CHUNK_SIZE) {
    const slice = cleaned.slice(i, i + SITEMAP_CHUNK_SIZE);
    const chunkIndex = Math.floor(i / SITEMAP_CHUNK_SIZE);
    const file = `sitemap-products-${chunkIndex}.json`;
    const payload = slice.map((p) => ({
      slug: p.slug,
      updatedAt: String(p.updatedAt || p.createdAt || nowIso),
    }));
    writeJson(path.join(SHARDS_DIR, file), payload, false);
    productSitemapChunks.push({ file, urlCount: payload.length });
  }

  return {
    shardCount: productShards.length,
    sitemapChunks: productSitemapChunks,
    categories: Array.from(categorySet).sort(),
    sourceCategories: Array.from(sourceCategorySet).sort(),
    totalProducts: cleaned.length,
  };
}

function processCategories() {
  const data = readJsonSafe(CATEGORIES_FILE);
  if (!data) {
    console.warn(`[shard-script] Skipping categories (file not found: ${CATEGORIES_FILE})`);
    return {
      shardCount: 0,
      partCategories: [],
      counts: { fsg: 0, industries: 0, productCategories: 0, partCategories: 0 },
    };
  }

  const outDir = path.join(SHARDS_DIR, "categories");
  const fsgCategories = Array.isArray(data.fsgCategories) ? data.fsgCategories : [];
  const industries = Array.isArray(data.industries) ? data.industries : [];
  const productCategories = Array.isArray(data.productCategories) ? data.productCategories : [];
  const partCategories = Array.isArray(data.partCategories) ? data.partCategories : [];

  const fsgRes = shardArray(fsgCategories, CATEGORY_SHARD_SIZE, outDir, "fsg-categories");
  const indRes = shardArray(industries, CATEGORY_SHARD_SIZE, outDir, "industries");
  const prodCatRes = shardArray(productCategories, CATEGORY_SHARD_SIZE, outDir, "product-categories");
  const partCatRes = shardArray(partCategories, CATEGORY_SHARD_SIZE, outDir, "part-categories");

  const index = {
    generatedAt: new Date().toISOString(),
    fsgCategories: fsgRes.shards,
    industries: indRes.shards,
    productCategories: prodCatRes.shards,
    partCategories: partCatRes.shards,
    slugMaps: {
      industries: indRes.slugMap,
      productCategories: prodCatRes.slugMap,
      partCategories: partCatRes.slugMap,
    },
  };

  writeJson(path.join(outDir, "index.json"), index, true);

  const shardCount =
    fsgRes.shards.length +
    indRes.shards.length +
    prodCatRes.shards.length +
    partCatRes.shards.length;

  return {
    shardCount,
    partCategories,
    counts: {
      fsg: fsgCategories.length,
      industries: industries.length,
      productCategories: productCategories.length,
      partCategories: partCategories.length,
    },
  };
}

function processSiteCategories() {
  const parsed = readJsonSafe(SITE_CATEGORIES_FILE);
  if (!parsed) {
    console.warn(
      `[shard-script] Skipping site-categories (file not found: ${SITE_CATEGORIES_FILE})`
    );
    return { shardCount: 0, count: 0 };
  }

  const list = Array.isArray(parsed) ? parsed : parsed.categories || [];
  const outDir = path.join(SHARDS_DIR, "site-categories");
  const res = shardArray(list, CATEGORY_SHARD_SIZE, outDir, "site-categories");

  writeJson(
    path.join(outDir, "index.json"),
    {
      generatedAt: new Date().toISOString(),
      shardSize: CATEGORY_SHARD_SIZE,
      shards: res.shards,
    },
    true
  );
  writeJson(path.join(outDir, "slug-map.json"), res.slugMap, true);

  return { shardCount: res.shards.length, count: list.length };
}

function processBrands() {
  const outDir = path.join(SHARDS_DIR, "brands");
  const explicitBrands = readJsonSafe(BRANDS_FILE);

  if (!Array.isArray(explicitBrands) || explicitBrands.length === 0) {
    console.warn(`[shard-script] No brand records found in data/brands.json`);
    writeJson(
      path.join(outDir, "index.json"),
      {
        generatedAt: new Date().toISOString(),
        source: "data/brands.json (missing)",
        shardSize: BRAND_SHARD_SIZE,
        shards: [],
      },
      true
    );
    writeJson(path.join(outDir, "slug-map.json"), {}, true);
    return { shardCount: 0, count: 0, brands: [], source: "unavailable" };
  }

  const brandList = explicitBrands.map((brand) => ({
    ...brand,
    name: String(brand.name || "").trim(),
    slug: slugify(brand.slug || brand.name),
    group: String(brand.group || "Other Brands").trim(),
    count: Number(brand.count) || 0,
    categories: Array.isArray(brand.categories) ? brand.categories : [],
    description: String(brand.description || ""),
    aliases: Array.isArray(brand.aliases) ? brand.aliases : [],
    appCounts:
      brand.appCounts && typeof brand.appCounts === "object" ? brand.appCounts : {},
    apps: Array.isArray(brand.apps) ? brand.apps : [],
  }));

  const res = shardArray(brandList, BRAND_SHARD_SIZE, outDir, "brands");

  writeJson(
    path.join(outDir, "index.json"),
    {
      generatedAt: new Date().toISOString(),
      source: "data/brands.json",
      shardSize: BRAND_SHARD_SIZE,
      shards: res.shards,
    },
    true
  );
  writeJson(path.join(outDir, "slug-map.json"), res.slugMap, true);

  return {
    shardCount: res.shards.length,
    count: brandList.length,
    brands: brandList.map((brand) => brand.name),
    source: "data/brands.json",
  };
}

function buildSitemapChunks(productResult, categoryResult, siteCategoryResult) {
  const blogs = readJsonSafe(BLOGS_FILE, []);
  const blogCount = Array.isArray(blogs) ? blogs.length : 0;

  const productChunks = productResult.sitemapChunks.map((chunk, index) => ({
    chunkId: String(FIXED_SITEMAP_CHUNK_COUNT + index),
    kind: "products",
    file: chunk.file,
    urlCount: chunk.urlCount,
  }));

  const chunks = [
    {
      chunkId: "0",
      kind: "static",
      file: "",
      urlCount: STATIC_SITEMAP_URL_COUNT,
    },
    {
      chunkId: "1",
      kind: "categories",
      file: "",
      urlCount: siteCategoryResult.count,
    },
    {
      chunkId: "2",
      kind: "industries",
      file: "",
      urlCount: categoryResult.counts.industries,
    },
    {
      chunkId: "3",
      kind: "blog",
      file: "",
      urlCount: blogCount,
    },
    ...productChunks,
  ];

  writeJson(path.join(SHARDS_DIR, "sitemap-chunks.json"), chunks, true);
  return chunks;
}

function run() {
  console.log("[shard-script] Starting unified data sharding...");

  if (fs.existsSync(SHARDS_DIR)) {
    fs.rmSync(SHARDS_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(SHARDS_DIR, { recursive: true });

  const productResult = processProducts();
  const categoryResult = processCategories();
  const siteCategoryResult = processSiteCategories();
  const brandResult = processBrands();
  const sitemapChunks = buildSitemapChunks(
    productResult,
    categoryResult,
    siteCategoryResult
  );

  const manifest = {
    generatedAt: new Date().toISOString(),
    shardSize: SHARD_SIZE,
    categoryShardSize: CATEGORY_SHARD_SIZE,
    brandShardSize: BRAND_SHARD_SIZE,
    sitemapChunkSize: SITEMAP_CHUNK_SIZE,
    shardCount: productResult.shardCount,
    categoryShardCount: categoryResult.shardCount,
    siteCategoryShardCount: siteCategoryResult.shardCount,
    brandShardCount: brandResult.shardCount,
    sitemapChunkCount: sitemapChunks.length,
    productSitemapChunkCount: productResult.sitemapChunks.length,
    siteCategoryCount: siteCategoryResult.count,
    industryCount: categoryResult.counts.industries,
    brandCount: brandResult.count,
    brandGroupCount: new Set(
      (readJsonSafe(BRANDS_FILE, []) || []).map((b) => String(b.group || "Other Brands"))
    ).size,
    categories: productResult.categories,
    sourceCategories: productResult.sourceCategories,
    brands: brandResult.brands,
    totalProducts: productResult.totalProducts,
  };

  writeJson(path.join(SHARDS_DIR, "manifest.json"), manifest, true);

  console.log("[shard-script] Sharding complete:");
  console.log(
    `  - Products:        ${productResult.shardCount} shard(s), ${productResult.totalProducts} record(s), ${productResult.sitemapChunks.length} product sitemap chunk(s)`
  );
  console.log(
    `  - Categories:      ${categoryResult.shardCount} shard(s) (${categoryResult.counts.fsg} FSG, ${categoryResult.counts.industries} industries, ${categoryResult.counts.productCategories} product categories, ${categoryResult.counts.partCategories} part categories)`
  );
  console.log(
    `  - Site Categories: ${siteCategoryResult.shardCount} shard(s), ${siteCategoryResult.count} category record(s)`
  );
  console.log(
    `  - Brands:          ${brandResult.shardCount} shard(s), ${brandResult.count} brand record(s) (${brandResult.source})`
  );
  console.log(
    `  - Sitemaps:        ${sitemapChunks.length} numbered child chunk(s) (0.xml–${sitemapChunks.length - 1}.xml)`
  );
  console.log("  - Manifest:        data/shards/manifest.json");
}

run();
