import { NextResponse } from "next/server";
import {
  getBlogs,
  getIndustries,
  getShardManifest,
  getSiteCategories,
  getSitemapChunkItems,
  getSitemapChunks,
} from "@/lib/data";
import { SITE_CONFIG } from "@/lib/site-config";

interface UrlEntry {
  loc: string;
  lastmod?: string;
  changefreq: string;
  priority: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toIsoTimestamp(value: string | undefined, fallback: string): string {
  const raw = String(value || "").trim();
  if (!raw) return fallback;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return `${raw}T00:00:00.000Z`;
  return raw;
}

function renderUrlSet(urls: UrlEntry[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>${
      u.lastmod ? `\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>` : ""
    }
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
}

function staticUrls(lastMod: string): UrlEntry[] {
  const paths: Array<{
    path: string;
    changefreq: string;
    priority: string;
  }> = [
    { path: "/", changefreq: "weekly", priority: "1.0" },
    { path: "/about", changefreq: "monthly", priority: "0.8" },
    { path: "/categories", changefreq: "weekly", priority: "0.9" },
    { path: "/products", changefreq: "daily", priority: "0.9" },
    { path: "/brands", changefreq: "weekly", priority: "0.8" },
    { path: "/industries", changefreq: "monthly", priority: "0.8" },
    { path: "/quality-compliance", changefreq: "monthly", priority: "0.7" },
    { path: "/blog", changefreq: "weekly", priority: "0.8" },
    { path: "/faq", changefreq: "monthly", priority: "0.7" },
    { path: "/contact", changefreq: "monthly", priority: "0.8" },
    { path: "/request-a-quote", changefreq: "monthly", priority: "0.9" },
    { path: "/sitemap", changefreq: "weekly", priority: "0.5" },
  ];

  return paths.map((item) => ({
    loc: `${SITE_CONFIG.url}${item.path === "/" ? "/" : item.path}`,
    lastmod: lastMod,
    changefreq: item.changefreq,
    priority: item.priority,
  }));
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ chunk: string }> }
) {
  const { chunk } = await context.params;
  if (!/^\d+\.xml$/.test(chunk)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const chunkId = chunk.replace(/\.xml$/, "");
  const chunks = getSitemapChunks();
  const matched = chunks.find((entry) => entry.chunkId === chunkId);
  if (!matched) {
    return new NextResponse("Sitemap chunk not found", { status: 404 });
  }

  const manifest = getShardManifest();
  const lastMod = manifest.generatedAt;
  let urls: UrlEntry[] = [];

  if (matched.kind === "static") {
    urls = staticUrls(lastMod);
  } else if (matched.kind === "categories") {
    urls = getSiteCategories().map((c) => ({
      loc: `${SITE_CONFIG.url}/categories/${c.slug}`,
      lastmod: lastMod,
      changefreq: "weekly",
      priority: "0.85",
    }));
  } else if (matched.kind === "industries") {
    urls = getIndustries().map((i) => ({
      loc: `${SITE_CONFIG.url}/industries/${i.slug}`,
      lastmod: lastMod,
      changefreq: "monthly",
      priority: "0.8",
    }));
  } else if (matched.kind === "blog") {
    urls = getBlogs().map((b) => ({
      loc: `${SITE_CONFIG.url}/blog/${b.slug}`,
      lastmod: toIsoTimestamp(b.updatedAt || b.publishedAt, lastMod),
      changefreq: "monthly",
      priority: "0.75",
    }));
  } else if (matched.kind === "products" && matched.file) {
    const items = getSitemapChunkItems(matched.file);
    urls = items.map((item) => ({
      loc: `${SITE_CONFIG.url}/products/${item.slug}`,
      lastmod: toIsoTimestamp(item.updatedAt, lastMod),
      changefreq: "weekly",
      priority: "0.7",
    }));
  } else {
    return new NextResponse("Sitemap chunk not found", { status: 404 });
  }

  return new NextResponse(renderUrlSet(urls), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
