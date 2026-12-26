import { NextResponse } from "next/server";
import { getShardManifest, getSitemapChunks } from "@/lib/data";
import { SITE_CONFIG } from "@/lib/site-config";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const chunks = getSitemapChunks();
  const manifest = getShardManifest();
  const lastMod = manifest.generatedAt;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${chunks
  .map((chunk) => {
    const loc = `${SITE_CONFIG.url}/sitemaps/${chunk.chunkId}.xml`;
    return `<sitemap><loc>${escapeXml(loc)}</loc><lastmod>${escapeXml(lastMod)}</lastmod></sitemap>`;
  })
  .join("\n")}
</sitemapindex>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
