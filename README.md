# WirePump

A **quotation-based B2B web platform** for aircraft spare parts, industrial gas turbine components, instrumentation, valves, automation controls, electrical components, rotating equipment, and aviation test equipment.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS 4**. Designed with an **external API-first** architecture that automatically falls back to a curated **20,000-product local dataset** if the external API is unavailable.

---

## Key Features

- **API-First Catalog with Local 20k Fallback** — Fetches live products, categories, and brands from the external Catalog Admin REST API (`/api/v1/*`) via Bearer token, with automatic fallback to local JSON shards in `data/` on timeout, error, or missing config.
- **Strictly Quotation-Based B2B** — No cart, checkout, or public fixed prices (`unitPrice`, `currency`, and `quantityAvailable` are stripped from catalog responses).
- **Separated Off-Catalog RFQ Workflow** — Searching for a part number not found in the catalog renders a standalone `MissingPartRfqCard` for instant quote requests.
- **Interactive Procurement Guides (Blog)** — Live search, category filter pills, sort options, Grid/List toggle, reading progress bar, sticky scroll-spy table of contents, bookmarking, copy-link, and print/PDF support.
- **WireBot RFQ Concierge** — Client-side assistant with part-number and NSN detection, direct Search/RFQ routing, and quick contact links.
- **SVG Category Icons** — Clean `lucide-react` icons mapped by category instead of heavy raster banners.
- **AEO / GEO & Technical SEO** — Separated AI crawler rules in `robots.ts` (search vs user-triggered vs training bots), stable JSON-LD `@id` entity graph, dynamic XML sitemap index, IndexNow submission route, and `public/llms.txt`.
- **Protected SEO Audit Dashboard** — Basic-Auth gated `/seo-details` route via `proxy.ts` with `noindex, nofollow, noarchive`.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js `16.5.3` (App Router, Turbopack, standalone output) |
| UI | React `19.3.1`, Tailwind CSS `4`, `lucide-react` |
| State & Data | Redux Toolkit, TanStack React Query, Zod `4` |
| Language | TypeScript `5` |
| Data Source | External Catalog Admin REST API + local sharded JSON fallback |
| Deployment | Docker (`Dockerfile` included) |

---

## Folder Structure

```text
wirepump/
├── .agents/
│   └── skills/
│       └── unslop/                  # Installed UI design/cleanup skill
├── app/                             # Next.js App Router pages & API routes
│   ├── about/page.tsx               # About WirePump (dynamic)
│   ├── api/
│   │   ├── indexnow/route.ts        # Auth-protected IndexNow ping endpoint
│   │   ├── inquiries/route.ts       # RFQ / inquiry submission handler
│   │   └── products/route.ts        # Catalog search API (sets X-Catalog-Source header)
│   ├── blog/
│   │   ├── page.tsx                 # Interactive guides directory
│   │   └── [slug]/page.tsx          # Article view (progress bar, TOC, actions)
│   ├── brands/page.tsx              # OEM brands directory (dynamic)
│   ├── categories/
│   │   ├── page.tsx                 # Categories directory + FSG reference (dynamic)
│   │   └── [slug]/page.tsx          # Category detail + filtered catalog (dynamic)
│   ├── contact/page.tsx             # Contact page
│   ├── faq/page.tsx                 # Frequently asked questions
│   ├── industries/
│   │   ├── page.tsx                 # Industries overview (dynamic)
│   │   └── [slug]/page.tsx          # Industry detail page (dynamic)
│   ├── products/
│   │   ├── page.tsx                 # Searchable product catalog (dynamic)
│   │   └── [slug]/page.tsx          # Product detail & specs (dynamic)
│   ├── quality-compliance/page.tsx  # Condition & documentation overview
│   ├── request-a-quote/page.tsx     # Full B2B RFQ form
│   ├── seo-details/                 # Basic-Auth protected SEO audit dashboard
│   │   ├── export/                  # Audit export route
│   │   └── page.tsx
│   ├── sitemap/page.tsx             # HTML sitemap
│   ├── sitemap.xml/route.ts         # XML sitemap index
│   ├── sitemaps/[chunk]/route.ts    # Numbered XML sitemap chunks
│   ├── globals.css                  # Tailwind theme tokens & utility styles
│   ├── layout.tsx                   # Root layout, fonts, global JSON-LD, Navbar/Footer
│   ├── not-found.tsx                # Colorful animated 404 hub with search & links
│   ├── page.tsx                     # Home page (light architectural hero + sections)
│   └── robots.ts                    # Crawler & AI bot policy
├── components/
│   ├── BlogArticleEnhancements.tsx  # Progress bar, Copy/Save/Print bar, Sticky TOC
│   ├── BlogDirectory.tsx            # Blog search, category filters, sort, Grid/List toggle
│   ├── BrandGroupSummary.tsx        # Brand group summary cards
│   ├── BrandsDirectory.tsx          # Filterable OEM brands directory
│   ├── Breadcrumbs.tsx              # Breadcrumb UI + BreadcrumbList JSON-LD
│   ├── CatalogBrowser.tsx           # Product search, filters, pagination
│   ├── CategoriesDirectory.tsx      # Filterable categories directory
│   ├── CategoryCard.tsx             # Centered SVG icon category card
│   ├── CategoryIcon.tsx             # Domain-matched Lucide SVG icon resolver
│   ├── ChatbotWidget.tsx            # WireBot RFQ concierge & quick contact menu
│   ├── FaqAccordion.tsx             # Expandable FAQ UI + FAQPage JSON-LD
│   ├── Footer.tsx                   # Site footer
│   ├── HeroSearch.tsx               # Reusable search bar (light & dark variants)
│   ├── InquiryForm.tsx              # RFQ submission form
│   ├── JsonLd.tsx                   # Safe JSON-LD script injector
│   ├── MissingPartRfqCard.tsx       # Standalone off-catalog RFQ fallback card
│   ├── Navbar.tsx                   # Responsive header & mega menu
│   ├── ProductCard.tsx              # Product listing card
│   ├── Providers.tsx                # Redux & React Query providers
│   ├── QuoteButton.tsx              # Opens pre-filled RFQ modal
│   ├── QuoteModal.tsx               # Global quick-RFQ modal
│   ├── RfqFormWithQuery.tsx         # Query-param pre-filled RFQ form wrapper
│   └── SeoAuditToolbar.tsx          # Toolbar for /seo-details
├── data/                            # Local 20k fallback catalog & content JSON
│   ├── blogs.json                   # 8 procurement guides
│   ├── brands.json                  # Top 7 fallback brands (20,000 products total)
│   ├── categories.json              # FSG, industries, product & part categories
│   ├── products.json                # 20,000 fallback products
│   ├── site-categories.json         # Top 10 fallback site categories
│   └── shards/                      # Generated by `npm run shard` (do not edit manually)
├── lib/
│   ├── catalog-api.ts               # Server-only REST client for external /api/v1/*
│   ├── catalog-service.ts           # Unified async service (API-first + 20k fallback)
│   ├── data.ts                      # Local JSON/shard loader & filter helpers
│   ├── faqs.ts                      # Page & dynamic FAQ content
│   ├── seo.ts                       # Metadata & JSON-LD @id graph builders
│   ├── seo-audit-data.ts            # Data helpers for /seo-details
│   ├── seo-audit-types.ts           # Types for /seo-details
│   ├── site-config.ts               # Canonical company info & navigation
│   ├── store.ts                     # Redux store (quoteModal, chatbot, catalogFilters)
│   └── types.ts                     # Shared TypeScript interfaces
├── public/
│   ├── images/                      # Hero & brand assets
│   └── llms.txt                     # Concise factual summary for AI assistants (experimental)
├── scripts/
│   ├── geo-tracker.mjs              # Repeatable technical SEO/AEO/GEO baseline checker
│   ├── seed-sample-products.mjs     # Sample seed utility
│   ├── shard-products.mjs           # Product sharding utility
│   ├── shard-script.js              # Unified sharding script (`npm run shard`)
│   ├── trim-catalog.mjs             # Trims full catalog to top 20k products/cats/brands
│   └── verify-site.js               # Automated site verification (`npm run verify`)
├── .env.example                     # Environment variable template
├── Dockerfile                       # Standalone production container build
├── next.config.ts                   # Next.js config & security headers
├── package.json                     # Dependencies & npm scripts
└── proxy.ts                         # Basic Auth guard for /seo-details
```

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Yes | Public site URL (e.g. `https://wirepump.com`) |
| `SEO_USER` | Yes | Basic Auth username for `/seo-details` |
| `SEO_PASSWORD` | Yes | Basic Auth password for `/seo-details` |
| `CATALOG_API_URL` | Optional | Base URL of external Catalog Admin API. If unset/unreachable, uses local 20k fallback |
| `CATALOG_API_KEY` | Optional | Bearer token (`cat_live_...`) for `/api/v1/*` (server-side only) |
| `CATALOG_API_TIMEOUT_MS` | Optional | Request timeout before fallback (default `5000`) |
| `CATALOG_API_CACHE_TTL_MS` | Optional | In-memory API response cache TTL in ms (default `60000`) |
| `INDEXNOW_KEY` | Optional | IndexNow key matching `public/<INDEXNOW_KEY>.txt` |
| `INDEXNOW_ADMIN_SECRET` | Optional | Bearer secret protecting `POST /api/indexnow` in production |

### 3. Rebuild local fallback shards (if you edit `data/*.json`)

```bash
npm run shard
```

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start local Next.js dev server |
| `npm run build` | Build production standalone bundle |
| `npm run start` | Run production server |
| `npm run lint` | Run ESLint across the project |
| `npm run shard` | Rebuild `data/shards/` and sitemap chunks from `data/*.json` |
| `npm run verify` | Run automated site verification checks |
| `node scripts/geo-tracker.mjs [url]` | Run AEO/GEO/SEO baseline check (saves JSON report in `reports/`) |

---

## How Data Fetching Works

1. Every catalog-driven route calls `lib/catalog-service.ts`.
2. If `CATALOG_API_URL` and `CATALOG_API_KEY` are configured, it fetches live data from the external Catalog Admin API (`GET /api/v1/products`, `/categories`, `/brands`).
3. If the API is unconfigured, times out, returns a non-2xx status, or returns invalid JSON, it logs a warning and falls back to the local 20,000-product dataset via `lib/data.ts`.
4. `GET /api/products` includes an `X-Catalog-Source: api` or `X-Catalog-Source: fallback` response header so you can confirm which source answered immediately.

---

## Notes on SEO & AI Crawlers

- `app/robots.ts` separates **search/citation bots** (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Applebot`), **user-triggered live fetchers** (`ChatGPT-User`, `Claude-User`, `Perplexity-User`), and **model training crawlers** (`GPTBot`, `ClaudeBot`, `Google-Extended`).
- To opt out of AI training without losing search citations, change `allow: "/"` to `disallow: "/"` on only the training bot block in `app/robots.ts`.
- `POST /api/indexnow` submits updated URLs to IndexNow once `INDEXNOW_KEY`, `INDEXNOW_ADMIN_SECRET`, and `public/<INDEXNOW_KEY>.txt` are configured.
