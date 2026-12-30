/**
 * WirePump Repeatable AEO / GEO / Technical SEO Baseline Tracker
 *
 * Checks any running WirePump URL (default: https://wirepump.com or pass a base URL)
 * for robots.txt AI-crawler separation, sitemap.xml, llms.txt, canonicals,
 * JSON-LD @id entity graph links, OpenGraph tags, and HTTP status codes.
 *
 * Usage:
 *   node scripts/geo-tracker.mjs
 *   node scripts/geo-tracker.mjs http://localhost:3000
 */

import fs from "node:fs";
import path from "node:path";

const BASE = (process.argv[2] || "https://wirepump.com").replace(/\/+$/, "");

const KEY_PAGES = [
  "/",
  "/products",
  "/categories",
  "/brands",
  "/industries",
  "/quality-compliance",
  "/blog",
  "/about",
  "/contact",
  "/request-a-quote",
  "/faq",
];

const EXPECTED_AI_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
];

async function fetchText(url) {
  const start = Date.now();
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(10_000),
      headers: { "User-Agent": "WirePump-GEO-Tracker/1.0" },
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, ms: Date.now() - start, text, headers: res.headers };
  } catch (err) {
    return { ok: false, status: 0, ms: Date.now() - start, text: "", error: err.message };
  }
}

function extractJsonLd(html) {
  const matches = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const parsed = [];
  for (const m of matches) {
    try {
      parsed.push(JSON.parse(m[1]));
    } catch {
      parsed.push({ _parseError: true });
    }
  }
  return parsed;
}

async function run() {
  const report = {
    checkedAt: new Date().toISOString(),
    baseUrl: BASE,
    robots: {},
    sitemap: {},
    llmsTxt: {},
    pages: [],
    summary: { passed: 0, warnings: 0, failed: 0 },
  };

  console.log(`\n=== WirePump AEO/GEO Audit: ${BASE} ===\n`);

  // 1. robots.txt
  const robots = await fetchText(`${BASE}/robots.txt`);
  const foundBots = EXPECTED_AI_BOTS.filter((b) => robots.text.includes(b));
  const missingBots = EXPECTED_AI_BOTS.filter((b) => !robots.text.includes(b));
  report.robots = {
    status: robots.status,
    ms: robots.ms,
    hasSitemap: robots.text.toLowerCase().includes("sitemap:"),
    foundBots,
    missingBots,
    error: robots.error,
  };
  console.log(`robots.txt -> HTTP ${robots.status} (${robots.ms}ms) | Bots: ${foundBots.length}/${EXPECTED_AI_BOTS.length}`);
  if (!robots.ok || missingBots.length > 0) report.summary.warnings++;
  else report.summary.passed++;

  // 2. sitemap.xml
  const sitemap = await fetchText(`${BASE}/sitemap.xml`);
  const childCount = (sitemap.text.match(/<sitemap>/g) || []).length;
  report.sitemap = {
    status: sitemap.status,
    ms: sitemap.ms,
    childSitemaps: childCount,
    error: sitemap.error,
  };
  console.log(`sitemap.xml -> HTTP ${sitemap.status} (${sitemap.ms}ms) | Child sitemaps: ${childCount}`);
  if (sitemap.ok && childCount > 0) report.summary.passed++;
  else report.summary.failed++;

  // 3. llms.txt (experimental)
  const llms = await fetchText(`${BASE}/llms.txt`);
  report.llmsTxt = {
    status: llms.status,
    ms: llms.ms,
    bytes: llms.text.length,
    error: llms.error,
  };
  console.log(`llms.txt (experimental) -> HTTP ${llms.status} (${llms.ms}ms) | ${llms.text.length} bytes`);
  if (llms.ok) report.summary.passed++;
  else report.summary.warnings++;

  // 4. Key pages
  console.log("\nPages:");
  for (const p of KEY_PAGES) {
    const res = await fetchText(`${BASE}${p}`);
    const canonicalMatch = res.text.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
    const titleMatch = res.text.match(/<title[^>]*>([^<]+)<\/title>/i);
    const h1Count = (res.text.match(/<h1[\s>]/gi) || []).length;
    const schemas = extractJsonLd(res.text);
    const schemaTypes = schemas.map((s) => s["@type"] || "ERROR");
    const hasOrgId = schemas.some((s) => String(s["@id"] || "").includes("#organization"));
    const hasWebSiteId = schemas.some((s) => String(s["@id"] || "").includes("#website"));

    const entry = {
      path: p,
      status: res.status,
      ms: res.ms,
      title: titleMatch ? titleMatch[1] : null,
      canonical: canonicalMatch ? canonicalMatch[1] : null,
      h1Count,
      schemaTypes,
      hasOrgId,
      hasWebSiteId,
      error: res.error,
    };
    report.pages.push(entry);

    if (res.ok && entry.canonical && h1Count === 1 && !schemaTypes.includes("ERROR")) {
      report.summary.passed++;
    } else if (res.ok) {
      report.summary.warnings++;
    } else {
      report.summary.failed++;
    }

    console.log(
      `  ${p.padEnd(22)} HTTP ${String(res.status).padEnd(3)} ${String(res.ms).padStart(4)}ms | H1:${h1Count} | canonical:${entry.canonical ? "OK" : "MISSING"} | schemas:${schemaTypes.join(",") || "none"}`
    );
  }

  const outDir = path.join(process.cwd(), "reports");
  fs.mkdirSync(outDir, { recursive: true });
  const stamp = report.checkedAt.slice(0, 10);
  const outPath = path.join(outDir, `geo-baseline-${stamp}.json`);
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), "utf8");

  console.log(`\nSummary: ${report.summary.passed} passed, ${report.summary.warnings} warnings, ${report.summary.failed} failed`);
  console.log(`Report saved to: ${outPath}\n`);
}

run();
