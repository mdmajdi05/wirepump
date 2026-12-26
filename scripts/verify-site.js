/**
 * WirePump site verification script.
 *
 * Usage:
 *   npm run build && npm run start
 *   node scripts/verify-site.js
 *
 * Optional env:
 *   VERIFY_BASE_URL=http://localhost:3000
 */

/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS verification script */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const SHARDS_DIR = path.join(DATA_DIR, "shards");
const BASE = (process.env.VERIFY_BASE_URL || "http://localhost:3000").replace(/\/$/, "");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function readEnvValue(key) {
  if (process.env[key]) return process.env[key];
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return "";
  const line = fs
    .readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .find((entry) => entry.startsWith(`${key}=`));
  if (!line) return "";
  return line.slice(key.length + 1).trim().replace(/^["']|["']$/g, "");
}

const SITE_URL = (readEnvValue("NEXT_PUBLIC_SITE_URL") || "https://wirepump.com").replace(
  /\/$/,
  ""
);

let passed = 0;
const failures = [];

function check(condition, label, detail = "") {
  if (condition) {
    passed += 1;
    return true;
  }
  failures.push(`${label}${detail ? ` — ${detail}` : ""}`);
  return false;
}

function section(title) {
  console.log(`\n== ${title} ==`);
}

async function fetchText(route) {
  const res = await fetch(`${BASE}${route}`, { redirect: "manual" });
  const text = await res.text();
  return { status: res.status, headers: res.headers, text };
}

function normalizeHtml(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function extractJsonLd(html) {
  const blocks = [];
  const re =
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = re.exec(html))) {
    try {
      const parsed = JSON.parse(match[1]);
      if (Array.isArray(parsed)) blocks.push(...parsed);
      else blocks.push(parsed);
    } catch {
      failures.push("JSON-LD block failed to parse as JSON");
    }
  }
  return blocks;
}

function hasSchema(blocks, type) {
  return blocks.some((block) => block && block["@type"] === type);
}

function collectInternalLinks(html) {
  const links = new Set();
  const re = /href=["'](\/[^"'#]*)["']/g;
  let match;
  while ((match = re.exec(html))) {
    links.add(match[1].replace(/&amp;/g, "&"));
  }
  return [...links];
}

async function main() {
  const products = readJson(path.join(DATA_DIR, "products.json"));
  const siteCategories = readJson(path.join(DATA_DIR, "site-categories.json"));
  const categories = readJson(path.join(DATA_DIR, "categories.json"));
  const brands = readJson(path.join(DATA_DIR, "brands.json"));
  const blogs = readJson(path.join(DATA_DIR, "blogs.json"));
  const manifest = readJson(path.join(SHARDS_DIR, "manifest.json"));
  const chunks = readJson(path.join(SHARDS_DIR, "sitemap-chunks.json"));
  const slugMap = readJson(path.join(SHARDS_DIR, "slug-map.json"));

  const catSlugs = new Set(siteCategories.map((c) => c.slug));
  const indSlugs = new Set(categories.industries.map((i) => i.slug));
  const blogSlugs = new Set(blogs.map((b) => b.slug));
  const productSlugs = new Set(Object.keys(slugMap));

  /* ---------------------------------------------------------------- */
  section("Authoritative data counts");
  check(products.length === 119510, "products.json has 119,510 records", String(products.length));
  check(siteCategories.length === 146, "site-categories.json has 146 categories", String(siteCategories.length));
  check(categories.fsgCategories.length === 9, "categories.json has 9 fsgCategories");
  check(categories.industries.length === 8, "categories.json has 8 industries");
  check(categories.productCategories.length === 10, "categories.json has 10 productCategories");
  check(categories.partCategories.length === 13, "categories.json has 13 partCategories");
  check(brands.length === 703, "brands.json has 703 brands", String(brands.length));
  check(blogs.length === 8, "blogs.json has 8 guides", String(blogs.length));

  const computedGroups = new Map();
  for (const brand of brands) {
    const key = brand.group || "Other Brands";
    if (!computedGroups.has(key)) {
      computedGroups.set(key, { group: key, brandCount: 0, partCount: 0, brands: [] });
    }
    const entry = computedGroups.get(key);
    entry.brandCount += 1;
    entry.partCount += brand.count || 0;
    entry.brands.push(brand);
  }
  const groupSummaries = [...computedGroups.values()]
    .map((entry) => ({
      group: entry.group,
      brandCount: entry.brandCount,
      partCount: entry.partCount,
      leaders: entry.brands
        .filter((b) => (b.count || 0) >= 50 && b.name.trim().toLowerCase() !== "various")
        .sort((a, b) => (b.count || 0) - (a.count || 0) || a.name.localeCompare(b.name))
        .slice(0, 3)
        .map((b) => b.name),
    }))
    .sort((a, b) => b.partCount - a.partCount || a.group.localeCompare(b.group));

  const expectedTable = [
    ["Aircraft Parts", 666, 58070, ["Kapco Valtec", "Sullins", "Textron"]],
    ["Turbines & Power Generation", 7, 43422, ["GE", "Pratt & Whitney", "Siemens"]],
    ["Rotating Equipment", 7, 5736, ["Flender", "Milton Roy", "Atlas Copco"]],
    ["Instrumentation & Monitoring", 9, 4448, ["Honeywell", "AMETEK", "Bently Nevada"]],
    ["Automation & Controls", 7, 3632, ["ABB", "Woodward", "Allen-Bradley"]],
    ["Valves & Flow Control", 5, 438, ["Swagelok", "Metso"]],
    ["Electrical & Motors", 2, 250, ["Chint", "Baldor"]],
  ];
  check(groupSummaries.length === 7, "Brand group summary has 7 groups");
  for (let i = 0; i < expectedTable.length; i += 1) {
    const [group, brandCount, partCount, leaders] = expectedTable[i];
    const actual = groupSummaries[i];
    const leaderMatch =
      actual &&
      leaders.every((leader, idx) =>
        actual.leaders[idx]
          ? actual.leaders[idx].toLowerCase().includes(leader.toLowerCase())
          : false
      );
    check(
      actual &&
        actual.group === group &&
        actual.brandCount === brandCount &&
        actual.partCount === partCount &&
        leaderMatch,
      `Brand group row ${i + 1} matches required summary`,
      JSON.stringify(actual)
    );
  }

  /* ---------------------------------------------------------------- */
  section("Shards and numbered sitemap chunks");
  check(manifest.shardCount === 120, "manifest shardCount is 120", String(manifest.shardCount));
  check(manifest.sitemapChunkCount === 7, "manifest sitemapChunkCount is 7");
  const expectedChunks = [
    ["0", "static", 12],
    ["1", "categories", 146],
    ["2", "industries", 8],
    ["3", "blog", 8],
    ["4", "products", 45000],
    ["5", "products", 45000],
    ["6", "products", 29510],
  ];
  check(chunks.length === expectedChunks.length, "sitemap-chunks.json has 7 entries");
  for (const [chunkId, kind, urlCount] of expectedChunks) {
    const chunk = chunks.find((entry) => entry.chunkId === chunkId);
    check(
      chunk && chunk.kind === kind && chunk.urlCount === urlCount,
      `Sitemap chunk ${chunkId}.xml is ${kind} with ${urlCount} URLs`,
      JSON.stringify(chunk)
    );
    check(urlCount <= 50000, `Sitemap chunk ${chunkId}.xml under 50,000 URL limit`);
  }
  const productChunkSum = chunks
    .filter((c) => c.kind === "products")
    .reduce((sum, c) => sum + c.urlCount, 0);
  check(productChunkSum === products.length, "Product sitemap chunk counts sum to 119,510");

  const forbiddenKeys = ["unitPrice", "currency", "quantityAvailable"];
  let shardLeak = false;
  for (let i = 0; i < manifest.shardCount; i += 1) {
    const file = path.join(SHARDS_DIR, `products-${String(i).padStart(3, "0")}.json`);
    const shard = readJson(file);
    for (const record of shard) {
      if (forbiddenKeys.some((key) => key in record)) {
        shardLeak = true;
        break;
      }
    }
    if (shardLeak) break;
  }
  check(!shardLeak, "Product shards strip unitPrice, currency, and quantityAvailable");

  const indexLite = readJson(path.join(SHARDS_DIR, "index-lite.json"));
  check(indexLite.length === products.length, "index-lite.json has 119,510 records");

  /* ---------------------------------------------------------------- */
  section("HTTP availability");
  let reachable = true;
  try {
    const res = await fetch(`${BASE}/`, { redirect: "manual" });
    check(res.status === 200, "Dev/prod server is reachable at BASE URL", BASE);
  } catch (error) {
    reachable = false;
    check(false, "Server reachable at BASE URL", `${BASE} (${error.message})`);
  }

  if (!reachable) {
    console.error("\nServer not reachable. Start it with `npm run start` (after build) and rerun.");
    process.exit(1);
  }

  /* ---------------------------------------------------------------- */
  section("XML sitemap index and children");
  const sitemapIndex = await fetchText("/sitemap.xml");
  check(sitemapIndex.status === 200, "/sitemap.xml returns 200", String(sitemapIndex.status));
  check(
    sitemapIndex.headers.get("content-type")?.includes("application/xml"),
    "/sitemap.xml is XML"
  );
  const expectedIndexEntries = chunks.map((chunk) => {
    return `<sitemap><loc>${SITE_URL}/sitemaps/${chunk.chunkId}.xml</loc><lastmod>${manifest.generatedAt}</lastmod></sitemap>`;
  });
  for (const entry of expectedIndexEntries) {
    check(sitemapIndex.text.includes(entry), `Sitemap index contains exact entry: ${entry}`);
  }
  const sitemapEntryCount = (sitemapIndex.text.match(/<sitemap>/g) || []).length;
  check(sitemapEntryCount === chunks.length, "Sitemap index has 7 numbered child entries");

  const allUrls = new Set();
  for (const chunk of chunks) {
    const route = `/sitemaps/${chunk.chunkId}.xml`;
    const res = await fetchText(route);
    check(res.status === 200, `${route} returns 200`, String(res.status));
    check(
      res.headers.get("content-type")?.includes("application/xml"),
      `${route} is XML`
    );
    const locs = [...res.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    check(
      locs.length === chunk.urlCount,
      `${route} has ${chunk.urlCount} <loc> URLs`,
      String(locs.length)
    );
    const lastmods = [...res.text.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
    const isoRe = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
    check(
      lastmods.length === locs.length && lastmods.every((value) => isoRe.test(value)),
      `${route} has full ISO lastmod on every URL`
    );
    check(
      locs.every((loc) => loc.startsWith(`${SITE_URL}/`)),
      `${route} URLs use SITE_CONFIG.url (${SITE_URL})`
    );
    for (const loc of locs) allUrls.add(loc);
  }
  check(
    allUrls.size === 119510 + 146 + 8 + 8 + 12,
    "Total unique sitemap URLs equal 119,684",
    String(allUrls.size)
  );
  check(allUrls.has(`${SITE_URL}/categories/turbine-parts`), "Sitemap includes /categories/turbine-parts");
  check(allUrls.has(`${SITE_URL}/industries/power-generation`), "Sitemap includes /industries/power-generation");
  check(allUrls.has(`${SITE_URL}/sitemap`), "Sitemap includes /sitemap");
  check(
    allUrls.has(`${SITE_URL}/blog/how-to-write-an-rfq-for-aircraft-and-turbine-spare-parts`),
    "Sitemap includes blog guide"
  );

  for (const badRoute of ["/sitemaps/99.xml", "/sitemaps/foo.xml"]) {
    const res = await fetchText(badRoute);
    check(res.status === 404, `${badRoute} returns 404`, String(res.status));
  }

  /* ---------------------------------------------------------------- */
  section("Search API filters and pagination");
  const apiDefaultRes = await fetchText("/api/products?page=1&pageSize=12");
  check(apiDefaultRes.status === 200, "/api/products returns 200");
  const apiDefault = JSON.parse(apiDefaultRes.text);
  check(apiDefault.items.length === 12, "API default page returns 12 items");
  check(apiDefault.totalItems === 119510, "API reports 119,510 total products");
  check(
    apiDefault.totalPages === Math.ceil(119510 / 12),
    "API totalPages matches totalItems / pageSize"
  );
  check(
    apiDefault.facets.categories.length === 146 + 10 + 8,
    "API categories facet has 146 site + 10 product + 8 industry entries",
    String(apiDefault.facets.categories.length)
  );
  check(apiDefault.facets.brands.length === 703, "API brands facet has 703 brands");
  const facetBrandSlugs = new Set(apiDefault.facets.brands.map((b) => b.slug));

  const catRes = JSON.parse(
    (await fetchText("/api/products?category=turbine-parts&page=1&pageSize=12")).text
  );
  check(catRes.totalItems > 0, "Category filter returns matching turbine-parts records");
  check(
    catRes.items.every((item) => item.siteCategorySlug === "turbine-parts"),
    "Category filter restricts items to turbine-parts"
  );
  const catExpected = siteCategories.find((c) => c.slug === "turbine-parts");
  const siteCategorySlugs = new Set(siteCategories.map((c) => c.slug));
  const fallbackToTurbine = products.filter(
    (p) =>
      !siteCategorySlugs.has(String(p.sourceCategory || "").trim()) &&
      p.categorySlug === "turbine-engine-components"
  ).length;
  const expectedTurbineCount =
    products.filter((p) => String(p.sourceCategory || "").trim() === "turbine-parts").length +
    fallbackToTurbine;
  check(
    catExpected && catRes.totalItems === expectedTurbineCount,
    "Category filter count equals exact turbine-parts records plus generic turbine fallback",
    `${catRes.totalItems} vs ${expectedTurbineCount} (site-categories.json partCount ${catExpected && catExpected.partCount})`
  );

  const brandSlug = facetBrandSlugs.has("ge") ? "ge" : apiDefault.facets.brands[0].slug;
  const brandRes1 = JSON.parse(
    (await fetchText(`/api/products?brand=${encodeURIComponent(brandSlug)}&page=1&pageSize=12`)).text
  );
  check(brandRes1.totalItems > 0, `Brand filter (${brandSlug}) returns results`);
  check(brandRes1.filters.brand === brandSlug, "Brand filter echoes canonical brand slug");
  const brandRes2 = JSON.parse(
    (await fetchText(`/api/products?brand=${encodeURIComponent(brandSlug)}&page=2&pageSize=12`)).text
  );
  check(
    brandRes2.page === 2 &&
      brandRes2.items[0] &&
      brandRes1.items[0] &&
      brandRes2.items[0].id !== brandRes1.items[0].id,
    "Brand filter pagination returns distinct page 2 records"
  );

  const industryRes = JSON.parse(
    (await fetchText("/api/products?category=industry:power-generation&page=1&pageSize=12")).text
  );
  check(industryRes.totalItems > 0, "Industry filter returns results for power-generation");
  const productCatRes = JSON.parse(
    (await fetchText("/api/products?category=product:prod-04&page=1&pageSize=12")).text
  );
  check(productCatRes.totalItems > 0, "Product category filter returns results for prod-04");

  const searchRes = JSON.parse(
    (await fetchText("/api/products?q=Turbine%20Blade&page=1&pageSize=12")).text
  );
  check(searchRes.totalItems > 0, "Keyword search for 'Turbine Blade' returns results");
  check(
    searchRes.items.every((item) =>
      `${item.partNumber} ${item.displayTitle} ${item.shortDescription} ${item.manufacturer} ${item.brand} ${item.nsn} ${item.cage} ${item.category} ${item.sourceCategory} ${item.type}`
        .toLowerCase()
        .includes("turbine blade")
    ),
    "Search results contain the queried phrase"
  );
  const noMatchRes = JSON.parse(
    (await fetchText("/api/products?q=WP-NONEXISTENT-PART-0001&page=1&pageSize=12")).text
  );
  check(
    noMatchRes.totalItems === 0 && noMatchRes.items.length === 0,
    "Unknown part-number search returns an empty result set for the RFQ fallback card"
  );

  const combinedRes = JSON.parse(
    (await fetchText(
      `/api/products?category=turbine-parts&brand=${encodeURIComponent(brandSlug)}&q=Turbine&page=1&pageSize=12`
    )).text
  );
  check(
    combinedRes.filters.category === "turbine-parts" && combinedRes.filters.brand === brandSlug,
    "Combined category + brand + search filters apply together"
  );

  const clampRes = JSON.parse(
    (await fetchText("/api/products?page=1&pageSize=500")).text
  );
  check(clampRes.pageSize === 48, "API pageSize is clamped to 48");
  const clampPageRes = JSON.parse(
    (await fetchText("/api/products?page=999999&pageSize=12")).text
  );
  check(clampPageRes.page === clampPageRes.totalPages, "API page number clamps to totalPages");

  /* ---------------------------------------------------------------- */
  section("Rendered pages, schema, and quotation-only guardrails");
  const sampleProductSlug = apiDefault.items[0].slug;
  const sampleProduct = apiDefault.items[0];
  const corePages = {
    "/": ["Organization", "WebSite", "FAQPage"],
    "/about": ["FAQPage", "BreadcrumbList"],
    "/categories": ["CollectionPage", "FAQPage", "BreadcrumbList"],
    "/categories/turbine-parts": ["CollectionPage", "FAQPage", "BreadcrumbList"],
    "/products": ["FAQPage", "BreadcrumbList"],
    [`/products/${sampleProductSlug}`]: ["Product", "FAQPage", "BreadcrumbList"],
    "/brands": ["CollectionPage", "FAQPage", "BreadcrumbList"],
    "/industries": ["CollectionPage", "FAQPage", "BreadcrumbList"],
    "/industries/power-generation": ["CollectionPage", "FAQPage", "BreadcrumbList"],
    "/quality-compliance": ["FAQPage", "BreadcrumbList"],
    "/blog": ["FAQPage", "BreadcrumbList"],
    "/blog/how-to-write-an-rfq-for-aircraft-and-turbine-spare-parts": [
      "BlogPosting",
      "FAQPage",
      "BreadcrumbList",
    ],
    "/faq": ["FAQPage", "BreadcrumbList"],
    "/contact": ["ContactPage", "FAQPage", "BreadcrumbList"],
    "/request-a-quote": ["FAQPage", "BreadcrumbList"],
    "/sitemap": ["CollectionPage", "BreadcrumbList"],
  };

  const htmlCache = new Map();
  for (const [page, schemaTypes] of Object.entries(corePages)) {
    const res = await fetchText(page);
    htmlCache.set(page, res.text);
    check(res.status === 200, `${page} returns 200`, String(res.status));
    check(res.headers.get("content-type")?.includes("text/html"), `${page} is HTML`);
    const canonicalPath = page === "/" ? "" : page;
    check(
      res.text.includes(`rel="canonical" href="${SITE_URL}${canonicalPath}"`),
      `${page} has self-referencing canonical ${SITE_URL}${canonicalPath}`
    );
    check(res.text.includes("<html lang=\"en\""), `${page} declares lang="en"`);
    check(res.text.includes(`<meta name="description"`), `${page} has meta description`);
    const blocks = extractJsonLd(res.text);
    for (const type of schemaTypes) {
      check(hasSchema(blocks, type), `${page} includes ${type} JSON-LD`);
    }
  }

  const homeHtml = htmlCache.get("/");
  const homeText = normalizeHtml(homeHtml);
  check(
    !homeText.includes("Brand Coverage") &&
      !homeText.includes("Brand Groups at a Glance") &&
      !homeText.includes("Brand Group Summary") &&
      !/7 sourcing groups covering 703 OEM brand references/i.test(homeText) &&
      (homeHtml.match(/<table/g) || []).length === 0,
    "Home no longer renders the Brand Coverage / Brand Group Summary section"
  );
  check(homeText.includes("146"), "Home reflects 146 category count");
  check(homeText.includes("703"), "Home reflects 703 brand count");
  check(
    homeText.includes("WP // RFQ-01") &&
      homeText.includes("Priority Routing") &&
      homeText.includes("AOG & Outage Desk"),
    "Home renders the redesigned hero command card and AOG desk"
  );
  check(
    homeHtml.includes("bg-[#061421]") &&
      homeHtml.includes("[-webkit-text-stroke:1.2px_rgba(255,255,255,0.78)]") &&
      homeText.includes("WP // Global Desk") &&
      homeText.includes("Written quotation only") &&
      homeText.includes("Condition & paperwork confirmed"),
    "Home hero uses the dark circular-turbine editorial style"
  );
  const catalogBrowserSource = fs.readFileSync(
    path.join(ROOT, "components", "CatalogBrowser.tsx"),
    "utf8"
  );
  check(
    catalogBrowserSource.includes("data-rfq-fallback") &&
      catalogBrowserSource.includes("Off-Catalog Sourcing Request") &&
      catalogBrowserSource.includes("partNumber={searchTerm}") &&
      catalogBrowserSource.includes("Request Quote") &&
      !catalogBrowserSource.includes("No matching parts found in this view"),
    "Catalog search renders a part-number RFQ card instead of a not-found state"
  );
  const rfqFormSource = fs.readFileSync(
    path.join(ROOT, "components", "RfqFormWithQuery.tsx"),
    "utf8"
  );
  check(
    rfqFormSource.includes("useSearchParams") &&
      rfqFormSource.includes("partNumber") &&
      rfqFormSource.includes("productName") &&
      rfqFormSource.includes("defaultPartNumber={partNumber}") &&
      rfqFormSource.includes("defaultProductName={productName}"),
    "RFQ form prefills part number and product name from query parameters"
  );
  const inquiryFormSource = fs.readFileSync(
    path.join(ROOT, "components", "InquiryForm.tsx"),
    "utf8"
  );
  const quoteModalSource = fs.readFileSync(
    path.join(ROOT, "components", "QuoteModal.tsx"),
    "utf8"
  );
  const inquiryApiSource = fs.readFileSync(
    path.join(ROOT, "app", "api", "inquiries", "route.ts"),
    "utf8"
  );
  const faqsSource = fs.readFileSync(
    path.join(ROOT, "lib", "faqs.ts"),
    "utf8"
  );
  const requestQuoteHtml = htmlCache.get("/request-a-quote") || "";
  check(
    !/preferred\s+(?:hardware\s+)?condition/i.test(
      [
        inquiryFormSource,
        quoteModalSource,
        inquiryApiSource,
        faqsSource,
        requestQuoteHtml,
      ].join("\n")
    ) &&
      !inquiryFormSource.includes("Confirm on Quote") &&
      !inquiryFormSource.includes("form.condition") &&
      !inquiryApiSource.includes("condition:"),
    "Preferred Condition field and copy are removed from the RFQ form, quote popup email, FAQs, and inquiry API"
  );
  check(
    inquiryFormSource.includes("mail.google.com/mail/?view=cm") &&
      inquiryFormSource.includes("window.location.assign(gmailHref)") &&
      inquiryFormSource.includes("mailto:${SITE_CONFIG.email}?subject=") &&
      !inquiryFormSource.includes("Reference ID") &&
      !inquiryFormSource.includes("Opening your email app") &&
      !inquiryFormSource.includes("Inquiry Submitted Successfully"),
    "RFQ form directly redirects to a pre-filled email without a reference ID or success screen"
  );
  const inquiryRes = await fetch(`${BASE}/api/inquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Verification User",
      companyName: "Verification Co",
      email: "verify@example.com",
      country: "United States",
      inquiryType: "Request a Quote",
      partNumber: "VERIFY-123",
      message: "Verification test inquiry for the RFQ form redirect flow.",
    }),
  });
  const inquiryJson = await inquiryRes.json();
  check(
    inquiryRes.status === 201 &&
      inquiryJson.ok === true &&
      !Object.prototype.hasOwnProperty.call(inquiryJson, "referenceId"),
    "Inquiry API accepts RFQ submissions without a condition field"
  );
  check(
    homeHtml.includes("bg-[linear-gradient(135deg,#fff8ef_0%,#ffffff_48%,#e8f1fb_100%)]") &&
      homeText.includes("Ready When You Are") &&
      !homeText.includes("Brand Coverage"),
    "Home 'Ready When You Are' CTA uses the distinct light gradient background (not Footer navy)"
  );
  check(
    homeHtml.includes('aria-controls="products-mega-menu"') &&
      homeHtml.includes('aria-controls="wirepump-chatbot-panel"') &&
      homeHtml.includes('aria-controls="wirepump-contact-menu"'),
    "Home renders Navbar Products mega-menu trigger plus chatbot/contact controls"
  );
  check(
    !/fuel boost pump/i.test(homeText),
    "Home no longer promotes zero-result 'Fuel Boost Pump' search"
  );

  const categoriesHtml = htmlCache.get("/categories");
  const categoriesText = normalizeHtml(categoriesHtml);
  const categoriesBlocks = extractJsonLd(categoriesHtml);
  const categoriesCollection = categoriesBlocks.find((block) => block["@type"] === "CollectionPage");
  check(
    categoriesCollection?.mainEntity?.numberOfItems === 146,
    "Categories CollectionPage ItemList has 146 items"
  );
  check(
    categoriesText.includes("Brand Group Summary") &&
      categoriesText.includes("Brand Groups & Leading Manufacturers") &&
      !/>\s*Brands\s*<\/th>/.test(categoriesHtml) &&
      !/>\s*Parts\s*<\/th>/.test(categoriesHtml),
    "Categories page includes count-free brand-group summary (Groups/Leaders only)"
  );

  const brandsHtml = normalizeHtml(htmlCache.get("/brands"));
  const brandsBlocks = extractJsonLd(htmlCache.get("/brands"));
  const brandsCollection = brandsBlocks.find((block) => block["@type"] === "CollectionPage");
  check(
    brandsCollection?.mainEntity?.numberOfItems === 703,
    "Brands CollectionPage ItemList has 703 items"
  );
  check(
    brandsHtml.includes("All Groups") &&
      !/All Groups\s*\(/.test(brandsHtml) &&
      brandsHtml.includes("Brand Group Summary") &&
      !/>\s*Brands\s*<\/th>/.test(brandsHtml) &&
      !/>\s*Parts\s*<\/th>/.test(brandsHtml),
    "Brands page directory and summary omit brand/part count columns and option counts"
  );

  const industriesBlocks = extractJsonLd(htmlCache.get("/industries"));
  const industriesCollection = industriesBlocks.find((block) => block["@type"] === "CollectionPage");
  check(
    industriesCollection?.mainEntity?.numberOfItems === 8,
    "Industries CollectionPage ItemList has 8 items"
  );

  const productBlocks = extractJsonLd(htmlCache.get(`/products/${sampleProductSlug}`));
  const productSchema = productBlocks.find((block) => block["@type"] === "Product");
  check(
    productSchema && productSchema.sku === sampleProduct.partNumber,
    "Product schema matches rendered product part number"
  );
  const productSchemaJson = JSON.stringify(productSchema || {});
  check(
    !/"offers"|"price"|"priceCurrency"|"aggregateRating"|"review"/.test(productSchemaJson),
    "Product schema has no fabricated prices, offers, ratings, or reviews"
  );

  check(
    htmlCache.get("/categories/turbine-parts").includes("RFQ") &&
      !htmlCache.get("/categories/turbine-parts").includes("Add to Cart"),
    "Category detail page is quotation-only (RFQ present, no cart)"
  );

  const sitemapHtml = htmlCache.get("/sitemap");
  for (const chunk of chunks) {
    check(
      sitemapHtml.includes(`/sitemaps/${chunk.chunkId}.xml`),
      `/sitemap links to /sitemaps/${chunk.chunkId}.xml`
    );
  }
  check(
    sitemapHtml.includes(manifest.generatedAt),
    "/sitemap displays manifest.generatedAt timestamp"
  );
  const sitemapBlocks = extractJsonLd(sitemapHtml);
  const sitemapCollection = sitemapBlocks.find((block) => block["@type"] === "CollectionPage");
  check(
    sitemapCollection?.mainEntity?.numberOfItems > 0,
    "/sitemap includes CollectionPage + ItemList JSON-LD"
  );

  const contactBlocks = extractJsonLd(htmlCache.get("/contact"));
  const contactSchema = contactBlocks.find((block) => block["@type"] === "ContactPage");
  check(
    JSON.stringify(contactSchema || {}).includes("sales@wirepump.com") &&
      JSON.stringify(contactSchema || {}).includes("contactus@wirepump.com"),
    "ContactPage schema includes both sales and general inquiry emails"
  );

  /* ---------------------------------------------------------------- */
  section("llms.txt, robots.txt, protected route, 404, and link audit");
  const llms = await fetchText("/llms.txt");
  check(llms.status === 200, "/llms.txt returns 200");
  check(llms.text.includes("146") && llms.text.includes("703"), "llms.txt includes refreshed counts");
  for (const [group, brandCount, partCount, leaders] of expectedTable) {
    check(
      llms.text.includes(group) &&
        llms.text.includes(partCount.toLocaleString("en-US")) &&
        llms.text.includes(brandCount.toLocaleString("en-US")),
      `llms.txt includes ${group} row`
    );
    void leaders;
  }
  const llmsLinks = [...llms.text.matchAll(/https:\/\/wirepump\.com(\/[^\s)]*)/g)].map(
    (m) => m[1]
  );
  for (const linkPath of new Set(llmsLinks)) {
    if (linkPath === "/sitemap.xml") continue;
    if (linkPath.startsWith("/categories/")) {
      check(catSlugs.has(linkPath.split("/")[2]), `llms.txt category link valid: ${linkPath}`);
    } else if (linkPath.startsWith("/industries/")) {
      check(indSlugs.has(linkPath.split("/")[2]), `llms.txt industry link valid: ${linkPath}`);
    } else if (linkPath.startsWith("/blog/")) {
      check(blogSlugs.has(linkPath.split("/")[2]), `llms.txt blog link valid: ${linkPath}`);
    } else {
      const staticPaths = new Set([
        "/",
        "/products",
        "/categories",
        "/brands",
        "/industries",
        "/quality-compliance",
        "/blog",
        "/faq",
        "/contact",
        "/request-a-quote",
        "/sitemap",
      ]);
      check(staticPaths.has(linkPath), `llms.txt static link valid: ${linkPath}`);
    }
  }

  const robots = await fetchText("/robots.txt");
  check(robots.status === 200, "/robots.txt returns 200", String(robots.status));
  check(
    robots.text.includes(`Sitemap: ${SITE_URL}/sitemap.xml`),
    "robots.txt references Sitemap with SITE_CONFIG.url"
  );
  for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
    check(robots.text.includes(bot), `robots.txt includes ${bot}`);
  }
  check(
    robots.text.includes("Disallow: /seo-details") && robots.text.includes("Disallow: /api/"),
    "robots.txt disallows /seo-details and /api/"
  );

  const seoRes = await fetchText("/seo-details");
  check(
    seoRes.status === 401 || seoRes.status === 503,
    "/seo-details is protected without credentials",
    String(seoRes.status)
  );
  check(
    (seoRes.headers.get("x-robots-tag") || "").includes("noindex"),
    "/seo-details sends X-Robots-Tag noindex"
  );

  const seoUser = readEnvValue("SEO_USER");
  const seoPassword = readEnvValue("SEO_PASSWORD");
  if (seoUser && seoPassword) {
    const authHeader = `Basic ${Buffer.from(`${seoUser}:${seoPassword}`).toString("base64")}`;
    const docRes = await fetch(`${BASE}/seo-details`, {
      headers: { Authorization: authHeader },
      redirect: "manual",
    });
    const docHtml = await docRes.text();
    check(docRes.status === 200, "Authenticated /seo-details returns 200", String(docRes.status));
    check(
      (docRes.headers.get("x-robots-tag") || "").includes("noindex"),
      "Authenticated /seo-details keeps X-Robots-Tag noindex"
    );
    const docText = normalizeHtml(docHtml);
    check(
      docText.includes("WirePump Page-Wise SEO Details & Technical Audit"),
      "/seo-details renders the comprehensive SEO audit heading"
    );
    check(
      /<meta name="robots" content="noindex/i.test(docHtml),
      "/seo-details metadata is noindex"
    );
    const requiredSections = [
      "1. Document Control & Global SEO Baseline",
      "2. Core Page-by-Page SEO Details",
      "3. Category Pages",
      "4. Industry Sector Pages",
      "5. Blog / Procurement Guide Pages",
      "6. Product Detail Pages",
      "7. XML & HTML Sitemap Coverage",
      "8. Structured Data (JSON-LD) Inventory",
      "9. Keyword Research & Page Mapping",
      "10. Internal Linking Architecture",
      "11. External Link & Contact Action Inventory",
      "12. Technical SEO Assets, Headers & Endpoints",
      "13. AEO / GEO / Entity Readiness Checklist",
      "14. Prioritized Optimization Recommendations",
      "15. Data Sources & Reproducibility",
    ];
    const missingSections = requiredSections.filter((label) => !docText.includes(label));
    check(
      missingSections.length === 0,
      "/seo-details includes all 15 audit sections",
      missingSections.join(", ")
    );
    const lastCategory = siteCategories[siteCategories.length - 1];
    const lastIndustry = categories.industries[categories.industries.length - 1];
    const lastBlog = blogs[blogs.length - 1];
    const lastStaticProduct = indexLite[63];
    check(
      docText.includes(`/categories/${lastCategory.slug}`) &&
        docText.includes(`/industries/${lastIndustry.slug}`) &&
        docText.includes(`/blog/${lastBlog.slug}`) &&
        docText.includes(`/products/${lastStaticProduct.slug}`),
      "/seo-details inventories include representative last rows for categories, industries, blogs, and static products"
    );
    check(
      docText.includes("/seo-details") &&
        docText.includes("X-Robots-Tag: noindex, nofollow, noarchive") &&
        docText.includes("Basic Auth"),
      "/seo-details documents its own protection and noindex directives"
    );
    const brandGroups = [...new Set(brands.map((brand) => brand.group).filter(Boolean))];
    check(
      docText.includes("Brand Group Summary") &&
        docText.includes("intentionally removed from Home") &&
        brandGroups.every((group) => docText.includes(group)),
      "/seo-details documents the brand-group summary placement and all groups (not on Home)"
    );
    check(
      !/119,510|119,446|18,607|146 statically|12 static pages|703 Brands|7 Groups|7-group summary table/i.test(
        docText
      ),
      "/seo-details omits catalog totals (products, brands, categories, URLs)"
    );
    check(
      !/>\s*Brands\s*<\/th>/.test(docHtml) && !/>\s*Parts\s*<\/th>/.test(docHtml),
      "/seo-details tables omit Brand and Part count columns"
    );
    check(
      docHtml.includes("data-seo-toolbar") &&
        docHtml.includes('id="seo-expand-all"') &&
        docHtml.includes('id="seo-collapse-all"') &&
        docText.includes("Expand All Pages") &&
        docText.includes("Collapse All Pages") &&
        docHtml.includes("data-seo-collapsible") &&
        (docHtml.match(/data-seo-page-card/g) || []).length >= 20 &&
        docText.includes("Expand Page") &&
        docText.includes("Collapse Page"),
      "/seo-details provides expand/collapse controls for page cards and audit sections"
    );
    check(
      docHtml.includes('id="seo-page-filter"') &&
        docHtml.includes('id="seo-family-filter"') &&
        docHtml.includes('id="seo-page-select"') &&
        docHtml.includes('id="seo-export-csv"') &&
        docText.includes("Export CSV") &&
        docText.includes("Page Filter & Export") &&
        docHtml.includes("data-seo-page-item") &&
        docHtml.includes('data-page-family="category"') &&
        docHtml.includes('data-page-path="/categories/'),
      "/seo-details provides a page filter (search, family, specific page) and CSV export control"
    );

    const exportNoAuth = await fetchText("/seo-details/export");
    check(
      exportNoAuth.status === 401 || exportNoAuth.status === 503,
      "/seo-details/export CSV is protected without credentials",
      String(exportNoAuth.status)
    );

    const exportRes = await fetch(`${BASE}/seo-details/export`, {
      headers: { Authorization: authHeader },
    });
    const exportCsv = await exportRes.text();
    check(
      exportRes.status === 200 &&
        (exportRes.headers.get("content-type") || "").includes("text/csv") &&
        (exportRes.headers.get("content-disposition") || "").includes("attachment") &&
        (exportRes.headers.get("content-disposition") || "").includes(".csv") &&
        (exportRes.headers.get("x-robots-tag") || "").includes("noindex"),
      "/seo-details/export returns a protected CSV download with noindex header",
      String(exportRes.status)
    );
    check(
      exportCsv.charCodeAt(0) === 0xfeff &&
        exportCsv.includes('"Family","Path","Label","H1"') &&
        exportCsv.includes('"Core","/"') &&
        exportCsv.includes('"Category","/categories/') &&
        exportCsv.includes('"Industry","/industries/') &&
        exportCsv.includes('"Blog","/blog/') &&
        exportCsv.includes('"Product","/products/'),
      "/seo-details/export CSV includes header plus core, category, industry, blog, and product rows"
    );

    const filteredExportRes = await fetch(
      `${BASE}/seo-details/export?family=industry`,
      { headers: { Authorization: authHeader } }
    );
    const filteredCsv = await filteredExportRes.text();
    const filteredLines = filteredCsv.trim().split(/\r?\n/);
    check(
      filteredExportRes.status === 200 &&
        filteredLines.length >= 2 &&
        filteredLines.slice(1).every((line) => line.startsWith('"Industry",')),
      "/seo-details/export respects the active family filter",
      `${filteredLines.length} lines`
    );
  } else {
    failures.push("SEO_USER / SEO_PASSWORD not available to verify authenticated /seo-details");
  }

  const notFound = await fetchText("/definitely-not-a-real-wirepump-route");
  check(notFound.status === 404, "Unknown routes return 404", String(notFound.status));

  const staticPaths = new Set([
    "/",
    "/about",
    "/categories",
    "/products",
    "/brands",
    "/industries",
    "/quality-compliance",
    "/blog",
    "/faq",
    "/contact",
    "/request-a-quote",
    "/sitemap",
    "/sitemap.xml",
    "/llms.txt",
    "/robots.txt",
  ]);
  const linkAuditPages = ["/", "/about", "/categories", "/brands", "/industries", "/sitemap", "/faq", "/contact", "/request-a-quote"];
  const badLinks = [];
  for (const page of linkAuditPages) {
    const html = htmlCache.get(page);
    for (const rawHref of collectInternalLinks(html)) {
      const url = new URL(rawHref, "http://placeholder.local");
      const pathname = url.pathname.replace(/\/$/, "") || "/";
      if (staticPaths.has(pathname)) {
        if (pathname === "/products" && url.searchParams.get("brand")) {
          const brandParam = url.searchParams.get("brand");
          if (!facetBrandSlugs.has(brandParam)) badLinks.push(`${page} -> ${rawHref} (unknown brand)`);
        }
        continue;
      }
      if (pathname.startsWith("/categories/")) {
        if (!catSlugs.has(pathname.split("/")[2])) badLinks.push(`${page} -> ${rawHref}`);
        continue;
      }
      if (pathname.startsWith("/industries/")) {
        if (!indSlugs.has(pathname.split("/")[2])) badLinks.push(`${page} -> ${rawHref}`);
        continue;
      }
      if (pathname.startsWith("/blog/")) {
        if (!blogSlugs.has(pathname.split("/")[2])) badLinks.push(`${page} -> ${rawHref}`);
        continue;
      }
      if (pathname.startsWith("/products/")) {
        if (!productSlugs.has(pathname.split("/")[2])) badLinks.push(`${page} -> ${rawHref}`);
        continue;
      }
      if (pathname.startsWith("/sitemaps/")) continue;
      if (pathname.startsWith("/images/")) continue;
      if (pathname.startsWith("/_next/")) continue;
      if (pathname === "/favicon.ico" || pathname === "/apple-icon.png") continue;
      badLinks.push(`${page} -> ${rawHref}`);
    }
  }
  check(badLinks.length === 0, "Internal links on audited HTML pages resolve", badLinks.slice(0, 10).join("; "));

  const navbarSource = fs.readFileSync(path.join(ROOT, "components", "Navbar.tsx"), "utf8");
  const navbarHrefs = [...navbarSource.matchAll(/href:\s*"(\/[^"]+)"/g)].map((m) => m[1]);
  const invalidNavbarHrefs = navbarHrefs.filter((href) => {
    const pathname = href.split("?")[0];
    if (pathname.startsWith("/categories/")) return !catSlugs.has(pathname.split("/")[2]);
    return !staticPaths.has(pathname);
  });
  check(
    navbarSource.includes("ProductsBannerMenu") &&
      navbarSource.includes("Shop by Component Family") &&
      navbarSource.includes("Turbine &amp; Aircraft Platforms") &&
      navbarHrefs.length >= 15 &&
      invalidNavbarHrefs.length === 0,
    "Navbar Products banner mega-menu links resolve to valid authoritative routes",
    invalidNavbarHrefs.join(", ")
  );

  const chatbotSource = fs.readFileSync(path.join(ROOT, "components", "ChatbotWidget.tsx"), "utf8");
  check(
    chatbotSource.includes('id="wirepump-chatbot-panel"') &&
      chatbotSource.includes('id="wirepump-contact-menu"') &&
      chatbotSource.includes("WireBot") &&
      chatbotSource.includes("Contact WirePump") &&
      chatbotSource.includes("Sales &amp; RFQs") &&
      chatbotSource.includes("General Inquiries"),
    "Redesigned Chatbot and Contact Us widgets keep required IDs, labels, and contact links"
  );

  /* ---------------------------------------------------------------- */
  console.log(`\n========================================`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failures.length}`);
  if (failures.length > 0) {
    console.log("\nFailures:");
    for (const failure of failures) console.log(` - ${failure}`);
    process.exit(1);
  }
  console.log("All verification checks passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
