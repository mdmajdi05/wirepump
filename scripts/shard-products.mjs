import fs from "node:fs";
import path from "node:path";

/**
 * WirePump Product Data Sharding Script
 *
 * Splits a large local data/products.json (including 50,000+ SKUs) into:
 *  - data/shards/products-XXX.json       (full product records, sharded for O(1) detail reads)
 *  - data/shards/index-lite.json         (compact search/filter index with NO prices)
 *  - data/shards/slug-map.json           (slug -> shard file lookup map)
 *  - data/shards/sitemap-products-XXX.json (chunked at max 50,000 URLs per Google spec)
 *  - data/shards/sitemap-chunks.json     (chunk index for /sitemap.xml)
 *  - data/shards/manifest.json           (metadata & available categories/brands)
 *
 * Usage:
 *   node scripts/shard-products.mjs
 *   SHARD_SIZE=500 SITEMAP_CHUNK_SIZE=45000 node scripts/shard-products.mjs
 */

const ROOT = process.cwd();
const SOURCE_FILE = path.join(ROOT, "data", "products.json");
const SHARDS_DIR = path.join(ROOT, "data", "shards");

const SHARD_SIZE = Number(process.env.SHARD_SIZE || 200);
const SITEMAP_CHUNK_SIZE = Number(process.env.SITEMAP_CHUNK_SIZE || 45000);

function sanitizeProduct(raw) {
  // Strictly quotation-based B2B: strip unitPrice, currency, quantityAvailable from output shards
  const {
    unitPrice: _unitPrice,
    currency: _currency,
    quantityAvailable: _quantityAvailable,
    ...rest
  } = raw;

  return {
    ...rest,
    imageUrl: "", // Products render icons instead of images
    slug: String(raw.slug || raw.id || "")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, ""),
    categorySlug: String(raw.categorySlug || raw.category || "general")
      .toLowerCase()
      .trim(),
    manufacturer: String(raw.manufacturer || "Various").trim(),
    displayTitle: String(raw.displayTitle || raw.shortDescription || raw.partNumber || "").trim(),
    shortDescription: String(raw.shortDescription || raw.displayTitle || "").trim(),
    description: String(raw.description || raw.recordDescription || "").trim(),
    partNumber: String(raw.partNumber || raw.id || "").trim(),
  };
}

function run() {
  if (!fs.existsSync(SOURCE_FILE)) {
    console.error(`[shard-products] Source file not found: ${SOURCE_FILE}`);
    process.exit(1);
  }

  console.log(`[shard-products] Reading ${SOURCE_FILE}...`);
  const rawContent = fs.readFileSync(SOURCE_FILE, "utf8");
  const parsed = JSON.parse(rawContent);
  const products = Array.isArray(parsed) ? parsed : parsed.products || [];

  if (!Array.isArray(products) || products.length === 0) {
    console.error("[shard-products] No product records found in source JSON.");
    process.exit(1);
  }

  // Clean output directory before rewriting shards
  if (fs.existsSync(SHARDS_DIR)) {
    fs.rmSync(SHARDS_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(SHARDS_DIR, { recursive: true });

  const indexLite = [];
  const slugMap = {};
  const categorySet = new Set();
  const brandSet = new Set();
  const seenSlugs = new Set();
  const cleaned = [];

  for (const item of products) {
    const product = sanitizeProduct(item);
    if (!product.slug || seenSlugs.has(product.slug)) {
      product.slug = `${product.slug || "part"}-${String(product.id || cleaned.length).toLowerCase()}`;
    }
    seenSlugs.add(product.slug);
    cleaned.push(product);
    categorySet.add(product.categorySlug);
    brandSet.add(product.manufacturer);
  }

  // Write product shards
  let shardCount = 0;
  for (let i = 0; i < cleaned.length; i += SHARD_SIZE) {
    const slice = cleaned.slice(i, i + SHARD_SIZE);
    const shardName = `products-${String(shardCount).padStart(3, "0")}.json`;
    const shardPath = path.join(SHARDS_DIR, shardName);

    fs.writeFileSync(shardPath, JSON.stringify(slice), "utf8");

    for (const p of slice) {
      slugMap[p.slug] = shardName;
      indexLite.push({
        id: p.id,
        slug: p.slug,
        partNumber: p.partNumber,
        displayTitle: p.displayTitle,
        shortDescription: p.shortDescription,
        categorySlug: p.categorySlug,
        category: p.category,
        manufacturer: p.manufacturer,
        type: p.type || p.category,
        nsn: p.nsn || "",
        cage: p.cage || "",
        fsg: p.fsg || "",
        condition: p.condition || "Confirm on RFQ",
        shard: shardName,
        updatedAt: p.updatedAt || p.createdAt || new Date().toISOString(),
      });
    }
    shardCount++;
  }

  // Write compact search/filter index and slug lookup map
  fs.writeFileSync(path.join(SHARDS_DIR, "index-lite.json"), JSON.stringify(indexLite), "utf8");
  fs.writeFileSync(path.join(SHARDS_DIR, "slug-map.json"), JSON.stringify(slugMap), "utf8");

  // Write chunked sitemap manifests (max 45,000-50,000 URLs per chunk)
  const sitemapChunks = [];
  let smIndex = 0;
  for (let i = 0; i < cleaned.length; i += SITEMAP_CHUNK_SIZE) {
    const slice = cleaned.slice(i, i + SITEMAP_CHUNK_SIZE);
    const chunkId = `products-${smIndex}`;
    const file = `sitemap-${chunkId}.json`;
    const payload = slice.map((p) => ({
      slug: p.slug,
      updatedAt: (p.updatedAt || p.createdAt || new Date().toISOString()).slice(0, 10),
    }));
    fs.writeFileSync(path.join(SHARDS_DIR, file), JSON.stringify(payload), "utf8");
    sitemapChunks.push({
      chunkId,
      file,
      urlCount: payload.length,
    });
    smIndex++;
  }

  fs.writeFileSync(
    path.join(SHARDS_DIR, "sitemap-chunks.json"),
    JSON.stringify(sitemapChunks, null, 2),
    "utf8"
  );

  const manifest = {
    generatedAt: new Date().toISOString(),
    shardSize: SHARD_SIZE,
    sitemapChunkSize: SITEMAP_CHUNK_SIZE,
    shardCount,
    sitemapChunkCount: sitemapChunks.length,
    categories: Array.from(categorySet).sort(),
    brands: Array.from(brandSet).sort(),
  };

  fs.writeFileSync(path.join(SHARDS_DIR, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");

  console.log(
    `[shard-products] Done! Created ${shardCount} product shard(s), ${sitemapChunks.length} sitemap chunk(s), ${manifest.categories.length} categories, ${manifest.brands.length} brands.`
  );
}

run();
