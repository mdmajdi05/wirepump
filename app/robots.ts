import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

/**
 * Crawler access policy separating:
 *   1. Search & indexing bots (Googlebot, Bingbot, Applebot, OAI-SearchBot, Claude-SearchBot, PerplexityBot)
 *   2. User-triggered live fetchers (ChatGPT-User, Claude-User, Perplexity-User)
 *   3. Model training crawlers (GPTBot, ClaudeBot, Google-Extended)
 *
 * All three groups currently allow public pages and block private/API paths.
 * To opt out of AI model training WITHOUT losing search/citation visibility,
 * change `allow: "/"` to `disallow: "/"` ONLY on the training group below.
 */
export default function robots(): MetadataRoute.Robots {
  const privatePaths = ["/seo-details", "/seo-details/", "/api/"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: privatePaths,
      },
      // Search & AI citation indexing bots (documented)
      {
        userAgent: [
          "OAI-SearchBot",
          "Claude-SearchBot",
          "PerplexityBot",
          "Applebot",
        ],
        allow: "/",
        disallow: privatePaths,
      },
      // User-triggered real-time fetchers (documented)
      {
        userAgent: ["ChatGPT-User", "Claude-User", "Perplexity-User"],
        allow: "/",
        disallow: privatePaths,
      },
      // AI model training crawlers (documented — separate policy knob)
      {
        userAgent: ["GPTBot", "ClaudeBot", "Google-Extended"],
        allow: "/",
        disallow: privatePaths,
      },
    ],
    sitemap: `${SITE_CONFIG.url}/sitemap.xml`,
    host: SITE_CONFIG.url,
  };
}
