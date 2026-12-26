import {
  getBlogs,
  getBrandGroupSummaries,
  getCatalogCounts,
  getGuidesForSiteCategories,
  getIndustries,
  getBrandsForIndustry,
  getAllProductSlugsForStatic,
  getProductBySlug,
  getProductIndex,
  getRelatedProducts,
  getRelatedSiteCategories,
  getShardManifest,
  getSiteCategories,
  getSiteCategoriesForIndustry,
  getSiteCategoryForProduct,
  getSitemapChunks,
} from "./data";
import {
  ABOUT_FAQS,
  BLOG_FAQS,
  BRANDS_FAQS,
  CATEGORIES_FAQS,
  CONTACT_FAQS,
  HOME_FAQS,
  INDUSTRIES_FAQS,
  PRODUCTS_FAQS,
  QUALITY_FAQS,
  RFQ_FAQS,
  getCategoryFaqs,
  getIndustryFaqs,
  getProductFaqs,
} from "./faqs";
import { truncateMeta } from "./seo";
import { SITE_CONFIG, type FaqItem } from "./site-config";
import type {
  BlogAuditRow,
  CategoryAuditRow,
  HeadingItem,
  IndustryAuditRow,
  KeywordMapRow,
  LinkRow,
  PageAudit,
  ProductAuditRow,
  RecommendationRow,
  SchemaInventoryRow,
  SeoAuditDocument,
  SitemapChunkAuditRow,
  TechnicalAssetRow,
} from "./seo-audit-types";
import type { BlogPost } from "./types";

const DEFAULT_OG_IMAGE = "/images/hero-turbine.jpg";

function absoluteUrl(path: string): string {
  return `${SITE_CONFIG.url}${path === "/" ? "" : path}`;
}

function absoluteAsset(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_CONFIG.url}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

interface PageAuditInput {
  path: string;
  label: string;
  metadataTitle: string;
  metaDescription: string;
  metaKeywords?: string[];
  ogImage?: string;
  ogType?: string;
  h1: string;
  headings: HeadingItem[];
  schema: string[];
  faq?: {
    heading: string;
    count: number;
    schemaCount: number;
    sections?: string[];
  } | null;
  internalLinks: string[];
  externalLinks: string[];
  ctas: string[];
  notes?: string[];
  noIndex?: boolean;
}

function buildPageAudit(input: PageAuditInput): PageAudit {
  const isHome = input.path === "/";
  const renderedTitle = isHome
    ? input.metadataTitle
    : `${input.metadataTitle} | ${SITE_CONFIG.name}`;

  return {
    path: input.path,
    label: input.label,
    metadataTitle: input.metadataTitle,
    metadataTitleLength: input.metadataTitle.length,
    renderedTitle,
    renderedTitleLength: renderedTitle.length,
    metaDescription: input.metaDescription,
    metaDescriptionLength: input.metaDescription.length,
    metaKeywords: input.metaKeywords ?? [],
    canonical: absoluteUrl(input.path),
    robots: input.noIndex
      ? "noindex, nofollow, noarchive"
      : "index, follow (googleBot: max-image-preview:large, max-snippet:-1, max-video-preview:-1)",
    ogImage: absoluteAsset(input.ogImage ?? DEFAULT_OG_IMAGE),
    ogType: input.ogType ?? "website",
    h1: input.h1,
    headings: input.headings,
    schema: input.schema,
    faq: input.faq ?? null,
    internalLinks: input.internalLinks,
    externalLinks: input.externalLinks,
    ctas: input.ctas,
    notes: input.notes ?? [],
  };
}

function faqAudit(
  heading: string,
  items: FaqItem[],
  schemaCount = items.length,
  sections?: string[]
) {
  return {
    heading,
    count: items.length,
    schemaCount,
    ...(sections ? { sections } : {}),
  };
}

function buildCorePages(): PageAudit[] {
  const home = buildPageAudit({
    path: "/",
    label: "Home",
    metadataTitle: "WirePump | Aviation & Turbine Spare Parts Supplier",
    metaDescription:
      "B2B quotation-based supplier of aircraft spare parts, gas turbine components, instrumentation, valves, automation controls, electrical parts, and test equipment from Houston, Texas.",
    metaKeywords: [
      "aircraft spare parts supplier",
      "gas turbine spare parts",
      "turbine parts sourcing",
      "aviation test equipment supplier",
      "instrumentation and controls sourcing",
      "aircraft parts RFQ",
    ],
    h1: "Precision Aviation, Turbine & Fluid-System Spare Parts",
    headings: [
      { level: "H2", text: "Product Categories" },
      { level: "H2", text: "Featured Spare Parts & Components" },
      { level: "H2", text: "Brands & Turbine Platforms Supported" },
      { level: "H2", text: "Built for Fast, Auditable B2B Procurement" },
      { level: "H3", text: "01 Submit Part Number or BOM" },
      { level: "H3", text: "02 Technical & Source Verification" },
      { level: "H3", text: "03 Formal Written Quotation" },
      { level: "H3", text: "04 Export Packing & Dispatch" },
      { level: "H2", text: "Industries We Serve" },
      { level: "H2", text: "Procurement Scenarios We Support" },
      { level: "H2", text: "Why Procurement Teams Trust WirePump" },
      { level: "H3", text: "Part-Number Accuracy First" },
      { level: "H3", text: "Transparent Documentation Scope" },
      { level: "H3", text: "Consolidated Multi-Category Sourcing" },
      { level: "H3", text: "Dedicated AOG & Outage Focus" },
      { level: "H2", text: "Procurement Guides & Technical Insights" },
      { level: "H2", text: "Frequently Asked Questions" },
      { level: "H2", text: "Need a Quote for a Critical Part Number or Outage List?" },
    ],
    schema: ["FAQPage"],
    faq: faqAudit("Frequently Asked Questions", HOME_FAQS),
    internalLinks: [
      "/categories (View All Categories; featured category cards → /categories/[slug])",
      "/products (Explore Full Catalog)",
      "/products?q=Turbine%20Blade, /products?q=Avionics, /products?q=Bearing (hero popular searches)",
      "/products/[slug] (featured product cards)",
      "/brands (Brands Directory; featured non-Various brands → /products?brand=[slug])",
      "/industries (All Industries; industry cards → /industries/[slug])",
      "/industries/power-generation, /industries/commercial-aviation-mro, /blog/legacy-parts-obsolescence-sourcing-guide (Procurement Scenarios)",
      "/quality-compliance (Read Quality & Compliance Overview)",
      "/blog (All Articles; latest guide cards → /blog/[slug])",
      "/request-a-quote (hero Submit RFQ Form; AOG quick RFQ; scenarios)",
      "/contact (Contact Sales Team)",
    ],
    externalLinks: [
      `mailto:${SITE_CONFIG.email} (hero button label, bottom CTA inline link)`,
      `mailto:${SITE_CONFIG.contactEmail} (bottom CTA inline link)`,
      "tel:+17137660381 (AOG & Outage Desk card, phone +1 713-766-0381)",
      "QuoteModal compose links (Gmail, Outlook, Yahoo) launched by Request a Quote / Open Quick RFQ buttons",
    ],
    ctas: [
      "Email sales@wirepump.com (hero QuoteButton → QuoteModal)",
      "Submit RFQ Form (/request-a-quote)",
      "Open Quick RFQ (AOG desk QuoteButton)",
      "Request a Quote (bottom CTA QuoteButton)",
      "Contact Sales Team (/contact)",
      "View All Categories (/categories)",
      "Explore Full Catalog (/products)",
      "Brands Directory (/brands)",
    ],
    notes: [
      "Home renders its own metadata title without the layout `%s | WirePump` suffix because the root page shares the layout segment.",
      "Intentionally no Brand Coverage / Brand Groups at a Glance / Brand Group Summary table on Home; the summary lives on /categories, /brands, and /llms.txt.",
      "No BreadcrumbList on Home (no Breadcrumbs component rendered).",
      "Hero trust bar highlights sourcing categories, OEM brand references, industries, and RFQ — no product totals.",
    ],
  });

  const about = buildPageAudit({
    path: "/about",
    label: "About",
    metadataTitle: "About WirePump | Aviation & Turbine Parts Supply",
    metaDescription:
      "Learn about WirePump, a Houston-based B2B quotation supplier for aircraft spare parts, turbine components, instrumentation, valves, controls, and test equipment.",
    h1: "About WirePump",
    headings: [
      { level: "H2", text: "Focused on Accurate, Transparent B2B Sourcing" },
      { level: "H3", text: "Core Principles" },
      { level: "H3", text: "Corporate Contact" },
      { level: "H2", text: "What We Source" },
      { level: "H3", text: "Turbine Parts & Hot Gas Path" },
      { level: "H3", text: "Aircraft Spare Parts" },
      { level: "H3", text: "Instrumentation, Valves & Controls" },
      { level: "H3", text: "Mechanical Power & Fluid Systems" },
      { level: "H2", text: "From First Inquiry to Final Delivery" },
      { level: "H3", text: "01 Inquiry & Scope" },
      { level: "H3", text: "02 Verification & Research" },
      { level: "H3", text: "03 Written Quotation" },
      { level: "H3", text: "04 Order & Dispatch" },
      { level: "H3", text: "05 Delivery Support" },
      { level: "H2", text: "What WirePump Does" },
      { level: "H2", text: "What WirePump Does Not Do" },
      { level: "H2", text: "Frequently Asked Questions" },
    ],
    schema: ["FAQPage", "BreadcrumbList"],
    faq: faqAudit("Frequently Asked Questions", ABOUT_FAQS),
    internalLinks: [
      "/contact (Contact Page button)",
      "/categories/turbine-parts (Explore Category — Turbine Parts & Hot Gas Path)",
      "/categories/aircraft-spare-parts (Explore Category — Aircraft Spare Parts)",
      "/categories/instrumentation (Explore Category — Instrumentation, Valves & Controls)",
      "/categories/mechanical-transmission-bearings (Explore Category — Mechanical Power & Fluid Systems)",
    ],
    externalLinks: [
      `mailto:${SITE_CONFIG.email} (Corporate Contact)`,
      `mailto:${SITE_CONFIG.contactEmail} (Corporate Contact)`,
      "tel:+17137660381 (Corporate Contact)",
    ],
    ctas: [
      "Request a Quote (QuoteButton → QuoteModal)",
      "Contact Page (/contact)",
      "Explore Category links (category detail links)",
    ],
    notes: [
      "No meta keywords field.",
      "Breadcrumb: Home → About Us (/about).",
    ],
  });

  const categories = buildPageAudit({
    path: "/categories",
    label: "Categories",
    metadataTitle: "Product Categories | Aviation & Turbine Parts",
    metaDescription:
      "Explore WirePump spare parts categories: turbine and aircraft spare parts, instrumentation, valves, automation, electrical, rotating equipment, and aviation test equipment.",
    h1: "All Product Categories",
    headings: [
      { level: "H2", text: "Identify the Exact Component Family" },
      { level: "H2", text: "Filter by Brand, Part Number & Keyword" },
      { level: "H2", text: "Quote Condition & Paperwork Together" },
      { level: "H2", text: "Explore Categories" },
      { level: "H2", text: "Brand Groups at a Glance" },
      { level: "H3", text: "Brand Groups & Leading Manufacturers" },
      { level: "H2", text: "Sourcing Across Multiple Categories?" },
      { level: "H3", text: "Planned Turbine Outage Package" },
      { level: "H2", text: "Federal Supply Group (FSG) Reference" },
      { level: "H2", text: "Frequently Asked Questions" },
    ],
    schema: ["CollectionPage", "ItemList", "FAQPage", "BreadcrumbList"],
    faq: faqAudit("Frequently Asked Questions", CATEGORIES_FAQS),
    internalLinks: [
      "/categories/[slug] (category cards in CategoriesDirectory; paginated client-side)",
      "/brands (Explore All Brands; BrandGroupSummary link)",
      "/products (Search the Full Catalog; Search All Parts)",
      "/request-a-quote (Open RFQ Form)",
    ],
    externalLinks: [
      `mailto:${SITE_CONFIG.email} (multi-category RFQ copy)`,
      `mailto:${SITE_CONFIG.contactEmail} (general catalog questions copy)`,
    ],
    ctas: [
      "Request a Category Quote (QuoteButton → QuoteModal)",
      "Submit Multi-Line RFQ (QuoteButton → QuoteModal)",
      "Open RFQ Form (/request-a-quote)",
      "Search the Full Catalog (/products)",
      "Explore All Brands (/brands)",
    ],
    notes: [
      "Brand Group Summary table retained here (group names and leading brands only; brand and part counts omitted).",
      "FSG/FSC reference table lists Federal Supply Group entries from data/categories.json.",
      "Directory schema ItemList covers all category pages.",
    ],
  });

  const products = buildPageAudit({
    path: "/products",
    label: "Products Catalog",
    metadataTitle: "Products Catalog | Search Aviation & Turbine Parts",
    metaDescription:
      "Search and filter aviation and industrial gas turbine spare parts by category, OEM brand, part number, NSN, or CAGE code. Request B2B quotes from WirePump.",
    h1: "Aviation & Turbine Spare Parts Catalog",
    headings: [
      { level: "H2", text: "Frequently Asked Questions" },
    ],
    schema: ["FAQPage", "BreadcrumbList"],
    faq: faqAudit("Frequently Asked Questions", PRODUCTS_FAQS),
    internalLinks: [
      "/products/[slug] (SSR initial ProductCards; additional pages fetched client-side from /api/products)",
      "Catalog filters update URL query params ?q=&category=&brand=&page= (client-side router.replace on reset)",
    ],
    externalLinks: [
      "Quote actions on ProductCard open QuoteModal (Gmail / Outlook / Yahoo / mailto sales@wirepump.com)",
    ],
    ctas: [
      "Search & Filter Catalog (input + category/brand selects + pagination)",
      "Request Quote on each ProductCard (QuoteButton)",
      "Reset Filters",
    ],
    notes: [
      "Initial catalog page is server-rendered via queryProducts({ page: 1, pageSize: 12 }); pagination/search/filtering is client-driven via /api/products.",
      "No visible H2 section heading for the catalog region — only the FAQ H2 (recommendation noted below).",
      "No meta keywords field; no product totals displayed in catalog UI.",
      "Breadcrumb: Home → Products.",
    ],
  });

  const brands = buildPageAudit({
    path: "/brands",
    label: "Brands Directory",
    metadataTitle: "Brands & Manufacturers | WirePump Directory",
    metaDescription:
      "Browse OEM brand references across component families for B2B quotation sourcing at WirePump, including GE, Pratt & Whitney, Siemens, Honeywell, ABB, Woodward, and more.",
    h1: "Brands & Manufacturers Directory",
    headings: [
      { level: "H2", text: "Identify the Manufacturer & Part Number" },
      { level: "H2", text: "Filter the Catalog or Send an RFQ" },
      { level: "H2", text: "Confirm Condition & Documentation" },
      { level: "H2", text: "Brand Groups, One Quotation Desk" },
      { level: "H3", text: "Brand Groups & Leading Manufacturers" },
      { level: "H2", text: "OEM Brand References" },
      { level: "H2", text: "Brand & Platform Support Notes" },
      { level: "H3", text: "Turbines & Power Generation" },
      { level: "H3", text: "Aircraft Parts, Instrumentation & Controls" },
      { level: "H3", text: "Valves, Flow & Electrical" },
      { level: "H3", text: "Manufacturer Not Listed?" },
      { level: "H2", text: "Frequently Asked Questions" },
    ],
    schema: ["CollectionPage", "ItemList", "FAQPage", "BreadcrumbList"],
    faq: faqAudit("Frequently Asked Questions", BRANDS_FAQS),
    internalLinks: [
      "/products?brand=[slug] (brand cards in BrandsDirectory → catalog brand filter; paginated client-side)",
      "/products (Browse Full Catalog)",
      "/request-a-quote (Submit RFQ)",
    ],
    externalLinks: [
      `mailto:${SITE_CONFIG.email} (RFQ email link)`,
      `mailto:${SITE_CONFIG.contactEmail} (general inquiries link)`,
      "Quote actions on brand cards open QuoteModal with brand context",
    ],
    ctas: [
      "Request a Brand Quote (hero QuoteButton → QuoteModal)",
      "Submit RFQ (/request-a-quote; QuoteButton)",
      "Filter Parts (/products?brand=[slug])",
      "Browse Full Catalog (/products)",
    ],
    notes: [
      "Rendered title repeats WirePump: `Brands & Manufacturers | WirePump Directory | WirePump`.",
      "No meta keywords field.",
      "Brand Group Summary table retained on this page (brand groups and leading brands only; counts omitted).",
      "Some brand descriptions still contain legacy 'AGO Aviation' wording (see recommendations).",
    ],
  });

  const industries = buildPageAudit({
    path: "/industries",
    label: "Industries",
    metadataTitle: "Industries We Serve | Aviation & Energy Supply",
    metaDescription:
      "WirePump supports power generation, oil & gas, marine & offshore, commercial aviation MRO, helicopter & rotorcraft, business aviation, government & defense supply, and industrial mechanical drive teams.",
    h1: "Industries We Serve",
    headings: [
      { level: "H2", text: "Explore Sector Requirements" },
      { level: "H2", text: "Power Generation · Oil & Gas · Marine & Offshore · Commercial Aviation & MRO · Helicopter & Rotorcraft · Business & General Aviation · Government & Defense Supply · Industrial & Mechanical Drive (sector card H2s)" },
      { level: "H2", text: "How Our RFQ Workflow Adapts to Your Sector" },
      { level: "H3", text: "Documentation & Release Criteria" },
      { level: "H3", text: "Outage, AOG & Shutdown Timing" },
      { level: "H3", text: "Export, Freight & Receiving" },
      { level: "H3", text: "Not Sure Which Sector Fits Your Requirement?" },
      { level: "H2", text: "Frequently Asked Questions" },
    ],
    schema: ["CollectionPage", "ItemList", "FAQPage", "BreadcrumbList"],
    faq: faqAudit("Frequently Asked Questions", INDUSTRIES_FAQS),
    internalLinks: [
      "/industries/[slug] (industry cards: power-generation, oil-and-gas, marine-and-offshore, commercial-aviation-mro, helicopter-and-rotorcraft, business-and-general-aviation, government-and-defense-supply, industrial-mechanical-drive)",
      "/request-a-quote (Open RFQ Form)",
      "/contact (Contact the Desk)",
    ],
    externalLinks: [
      `mailto:${SITE_CONFIG.email} (Start a Sector RFQ / quote copy)`,
      `mailto:${SITE_CONFIG.contactEmail} (Contact the Desk)`,
    ],
    ctas: [
      "Start a Sector RFQ (hero QuoteButton)",
      "Open RFQ Form (/request-a-quote)",
      "Explore [Sector] (/industries/[slug])",
      "Contact the Desk (/contact)",
    ],
    notes: [
      "No meta keywords field.",
      "Directory schema ItemList includes industry URLs.",
    ],
  });

  const quality = buildPageAudit({
    path: "/quality-compliance",
    label: "Quality & Compliance",
    metadataTitle: "Quality & Compliance | WirePump Sourcing",
    metaDescription:
      "Review WirePump quality assurance practices: part-number verification, transparent condition definitions, release documentation checks, and export packaging standards.",
    h1: "Quality & Compliance",
    headings: [
      { level: "H2", text: "How We Reduce Procurement Risk" },
      { level: "H3", text: "Exact Part-Number Verification" },
      { level: "H3", text: "Documented Condition Definitions" },
      { level: "H3", text: "No Unverified Claims" },
      { level: "H3", text: "Protective Export Packaging" },
      { level: "H2", text: "From RFQ to Dispatch: Five Verification Steps" },
      { level: "H3", text: "01 RFQ Intake & Clarification" },
      { level: "H3", text: "02 Part-Number & Revision Match" },
      { level: "H3", text: "03 Condition & Paperwork Confirmation" },
      { level: "H3", text: "04 Written Quotation" },
      { level: "H3", text: "05 Order Check & Protective Dispatch" },
      { level: "H2", text: "Counterfeit Risk, Legacy Parts & Export Handling" },
      { level: "H3", text: "Counterfeit & Unverified Part Prevention" },
      { level: "H3", text: "Legacy & Obsolete Part Research" },
      { level: "H3", text: "Protective Packaging & Export Coordination" },
      { level: "H2", text: "Frequently Asked Questions" },
    ],
    schema: ["FAQPage", "BreadcrumbList"],
    faq: faqAudit("Frequently Asked Questions", QUALITY_FAQS),
    internalLinks: [
      "/request-a-quote (Submit RFQ With Documentation Scope)",
      "/blog/legacy-parts-obsolescence-sourcing-guide (Read the legacy sourcing guide)",
    ],
    externalLinks: [
      "QuoteButton in hero opens QuoteModal (email sales@wirepump.com)",
    ],
    ctas: [
      "Discuss Documentation Requirements (QuoteButton → QuoteModal)",
      "Submit RFQ With Documentation Scope (/request-a-quote)",
      "Read the legacy sourcing guide (/blog/legacy-parts-obsolescence-sourcing-guide)",
    ],
    notes: [
      "No meta keywords field.",
      "FAQ section includes an extended question set.",
    ],
  });

  const blog = buildPageAudit({
    path: "/blog",
    label: "Blog & Guides",
    metadataTitle: "Blog | Aviation & Turbine Procurement Guides",
    metaDescription:
      "Read technical B2B sourcing guides covering aviation RFQs, documentation and condition standards, gas turbine hot-section sourcing, rotating equipment, and AOG procurement.",
    h1: "Blog & Procurement Guides",
    headings: [
      { level: "H2", text: "[Featured latest guide title] (dynamic)" },
      { level: "H2", text: "Sourcing Guides & Technical Notes" },
      { level: "H2", text: "[Article titles] (dynamic)" },
      { level: "H2", text: "Browse Related Part Categories" },
      { level: "H3", text: "Have a Sourcing Question the Guides Don't Cover?" },
      { level: "H2", text: "Frequently Asked Questions" },
    ],
    schema: ["FAQPage", "BreadcrumbList"],
    faq: faqAudit("Frequently Asked Questions", BLOG_FAQS),
    internalLinks: [
      "/blog/[slug] (article cards: featured latest + grid cards)",
      "/categories/[slug] (category chips under Browse Related Part Categories)",
      "/categories (All Categories)",
      "/request-a-quote (Ready to Quote a Part? / Open RFQ Form)",
      "/faq (Browse the FAQ)",
    ],
    externalLinks: [
      `mailto:${SITE_CONFIG.email} (CTA copy)`,
      `mailto:${SITE_CONFIG.contactEmail} (CTA copy)`,
    ],
    ctas: [
      "Ready to Quote a Part? (QuoteButton)",
      "Read the Full Guide / Read Full Guide (/blog/[slug])",
      "Browse the FAQ (/faq)",
      "Request a Quote (/request-a-quote)",
    ],
    notes: [
      "No meta keywords field.",
      "Posts ordered newest first; featured post is latest (legacy guide published 2026-12-15).",
      "Category chips create a strong internal-link block from /blog to every category page.",
    ],
  });

  const faq = buildPageAudit({
    path: "/faq",
    label: "FAQ",
    metadataTitle: "FAQ | WirePump Aviation & Turbine Supply",
    metaDescription:
      "Answers to common B2B buyer questions about WirePump quotation workflow, part-number search, documentation, AOG requests, and global shipping from Houston.",
    h1: "Frequently Asked Questions",
    headings: [
      { level: "H2", text: "General & Quotation Model" },
      { level: "H2", text: "Catalog & Part Search" },
      { level: "H2", text: "Product Categories" },
      { level: "H2", text: "Brands & Manufacturers" },
      { level: "H2", text: "Industries & Sectors" },
      { level: "H2", text: "Quality & Documentation" },
      { level: "H2", text: "Submitting an RFQ" },
      { level: "H2", text: "Blog & Guides" },
      { level: "H2", text: "Contact & Response Times" },
      { level: "H2", text: "About WirePump" },
    ],
    schema: ["FAQPage", "BreadcrumbList"],
    faq: faqAudit(
      "FAQ sections",
      [...HOME_FAQS, ...PRODUCTS_FAQS, ...CATEGORIES_FAQS, ...BRANDS_FAQS, ...INDUSTRIES_FAQS, ...QUALITY_FAQS, ...RFQ_FAQS, ...BLOG_FAQS, ...CONTACT_FAQS, ...ABOUT_FAQS],
      HOME_FAQS.length,
      [
        "General & Quotation Model",
        "Catalog & Part Search",
        "Product Categories",
        "Brands & Manufacturers",
        "Industries & Sectors",
        "Quality & Documentation",
        "Submitting an RFQ",
        "Blog & Guides",
        "Contact & Response Times",
        "About WirePump",
      ]
    ),
    internalLinks: [
      "/request-a-quote (Quick help: Request a Quote)",
      "/contact (Quick help: Contact the Desk)",
      "/blog (Quick help: Read Procurement Guides)",
    ],
    externalLinks: [
      `mailto:${SITE_CONFIG.email} (hero + Quick help copy)`,
      `mailto:${SITE_CONFIG.contactEmail} (hero + Quick help copy)`,
      "tel:+17137660381 (hero)",
    ],
    ctas: [
      "Request a Quote (/request-a-quote)",
      "Contact the Desk (/contact)",
      "Read Procurement Guides (/blog)",
    ],
    notes: [
      "FAQPage JSON-LD includes only HOME_FAQS because includeSchema is true only on the first section; the visible page renders the full FAQ set across all sections.",
      "Hero copy dynamically reports the FAQ answer tally across topics.",
      "No meta keywords field.",
    ],
  });

  const contact = buildPageAudit({
    path: "/contact",
    label: "Contact",
    metadataTitle: "Contact WirePump | Houston Sales Desk",
    metaDescription:
      "Contact WirePump in Houston, Texas for aviation and turbine spare parts quotes. Call +1 713-766-0381, email sales@wirepump.com for RFQs, or contactus@wirepump.com for general inquiries.",
    h1: "Contact Our Sales Team",
    headings: [
      { level: "H2", text: "Direct Contact Details" },
      { level: "H3", text: "Service Area & Shipping" },
      { level: "H2", text: "Send a Message" },
      { level: "H2", text: "Which Email Should I Use?" },
      { level: "H3", text: "Sales & RFQ Desk" },
      { level: "H3", text: "General Inquiries" },
      { level: "H2", text: "What to Include in Your Message" },
      { level: "H2", text: "How Your Message Is Handled" },
      { level: "H3", text: "01 Message received & triaged" },
      { level: "H3", text: "02 Routed to the right desk" },
      { level: "H3", text: "03 Verification & written response" },
      { level: "H2", text: "Frequently Asked Questions" },
    ],
    schema: ["ContactPage", "FAQPage", "BreadcrumbList"],
    faq: faqAudit("Frequently Asked Questions", CONTACT_FAQS),
    internalLinks: [
      "/request-a-quote (Full RFQ Form)",
      "/quality-compliance (Review quality & export practices)",
    ],
    externalLinks: [
      "tel:+17137660381 (Direct Contact Details, phone card)",
      `mailto:${SITE_CONFIG.email} (Sales & RFQ Desk card + routing copy)`,
      `mailto:${SITE_CONFIG.contactEmail} (General Inquiries card + routing copy)`,
      "QuoteButton 'Open Quick Email Popup (Gmail / Outlook / Yahoo)'",
    ],
    ctas: [
      "Open Quick Email Popup (QuoteButton → QuoteModal)",
      "Open Quote Popup (QuoteButton in email routing card)",
      "Full RFQ Form (/request-a-quote)",
      "Send a Message (InquiryForm → POST /api/inquiries → opens a pre-filled email to sales@wirepump.com)",
    ],
    notes: [
      "No meta keywords field.",
      "ContactPage schema repeats Organization contactPoint details matching NAP.",
      "InquiryForm has no file upload field by design.",
    ],
  });

  const requestQuote = buildPageAudit({
    path: "/request-a-quote",
    label: "Request a Quote (RFQ)",
    metadataTitle: "Request a Quote (RFQ) | WirePump B2B Supply",
    metaDescription:
      "Submit a B2B Request for Quotation for aircraft spare parts, turbine components, instrumentation, valves, rotating equipment, and test equipment from WirePump in Houston, TX.",
    h1: "Request a Quote (RFQ)",
    headings: [
      { level: "H2", text: "What Happens to Your RFQ" },
      { level: "H3", text: "01–04 [RFQ handling steps] (dynamic)" },
      { level: "H2", text: "RFQ Checklist" },
      { level: "H3", text: "Urgent AOG or Forced Outage?" },
      { level: "H2", text: "Frequently Asked Questions" },
    ],
    schema: ["FAQPage", "BreadcrumbList"],
    faq: faqAudit("Frequently Asked Questions", RFQ_FAQS),
    internalLinks: [
      "/blog/how-to-write-an-rfq-for-aircraft-and-turbine-spare-parts (Read the full RFQ guide)",
    ],
    externalLinks: [
      `mailto:${SITE_CONFIG.email} (RFQ email copy)`,
      `mailto:${SITE_CONFIG.contactEmail} (general inquiries copy)`,
      "tel:+17137660381 (Urgent AOG / Forced Outage phone card)",
      "QuoteButton 'Quick Mail Popup' → QuoteModal",
    ],
    ctas: [
      "Structured RFQ Form (InquiryForm → POST /api/inquiries → redirects to pre-filled email to sales@wirepump.com; supports ?partNumber=&productName= prefills)",
      "Quick Mail Popup (QuoteButton)",
      "Read the full RFQ guide (/blog/how-to-write-an-rfq...)",
      "Call +1 713-766-0381",
    ],
    notes: [
      "No meta keywords field.",
      "Product detail pages deep-link here with ?partNumber=...&productName=... query parameters (canonical remains /request-a-quote).",
    ],
  });

  const sitemap = buildPageAudit({
    path: "/sitemap",
    label: "HTML Sitemap",
    metadataTitle: "HTML Sitemap | WirePump Site Directory",
    metaDescription:
      "Browse the complete HTML sitemap for WirePump including core pages, product categories, brands, industries, technical procurement guides, and RFQ pages.",
    metaKeywords: [
      "WirePump sitemap",
      "aviation spare parts directory",
      "turbine parts categories",
      "XML sitemap index",
    ],
    h1: "HTML Sitemap",
    headings: [
      { level: "H2", text: "Numbered XML Sitemap Children" },
      { level: "H2", text: "Core Pages" },
      { level: "H2", text: "Product Categories" },
      { level: "H2", text: "Industries" },
      { level: "H2", text: "Blog Guides" },
      { level: "H2", text: "Brand Filters" },
      { level: "H2", text: "Looking for a Specific Part or Page?" },
    ],
    schema: ["CollectionPage", "ItemList", "BreadcrumbList"],
    faq: null,
    internalLinks: [
      "/sitemap.xml (Open Sitemap Index + intro link)",
      "/sitemaps/0.xml … /sitemaps/6.xml (numbered child sitemap cards)",
      "/ (Home), /about, /categories, /products, /brands, /industries, /quality-compliance, /blog, /faq, /contact, /request-a-quote, /sitemap (core page links)",
      "/categories/[slug] (category links)",
      "/industries/[slug] (industry links)",
      "/blog/[slug] (guide links)",
      "/products?brand=[slug] (brand filter links)",
      "/products (Search Products)",
      "/contact (Contact Us)",
    ],
    externalLinks: [
      `mailto:${SITE_CONFIG.email} (Looking for guidance block)`,
      `mailto:${SITE_CONFIG.contactEmail} (Looking for guidance block)`,
    ],
    ctas: [
      "Open Sitemap Index (/sitemap.xml)",
      "Search Products (/products)",
      "Contact Us (/contact)",
      "Browse all category/industry/blog/brand links",
    ],
    notes: [
      "Meta keywords field populated.",
      "Directory schema ItemList spans core pages, categories, industries, blogs, and XML sitemap chunks (brands are linked as filter URLs but not included in schema ItemList).",
      "Largest internal-link hub on the site.",
    ],
  });

  return [
    home,
    about,
    categories,
    products,
    brands,
    industries,
    quality,
    blog,
    faq,
    contact,
    requestQuote,
    sitemap,
  ];
}

function buildCategoryPages(): CategoryAuditRow[] {
  const categories = getSiteCategories();
  const firstProductByCategory = new Map<string, string>();
  for (const item of getProductIndex()) {
    if (item.siteCategorySlug && !firstProductByCategory.has(item.siteCategorySlug)) {
      firstProductByCategory.set(item.siteCategorySlug, item.slug);
    }
  }

  return categories.map((category) => {
    const renderedTitle = `${category.name} | B2B Spare Parts | WirePump`;
    const metaDescription = truncateMeta(category.description);
    const keywords = [
      category.name,
      `${category.name} supplier`,
      category.group,
      ...(category.maker ? [`${category.maker} parts`] : []),
      ...category.features.slice(0, 4),
    ];
    const relatedCategories = getRelatedSiteCategories(category.slug, 4);
    const relatedGuides = getGuidesForSiteCategories([category.slug], 3);
    const faqs = getCategoryFaqs(category);
    const catalogSsrItems = Math.min(12, category.partCount);
    const firstProductSlug = firstProductByCategory.get(category.slug);

    const notes = [
      `Metadata description truncated from ${category.description.length} source chars to ${metaDescription.length} via truncateMeta (max 155).`,
      category.image.endsWith(".svg")
        ? `Category image ${category.image} is SVG, so OG/Twitter image falls back to ${DEFAULT_OG_IMAGE}.`
        : `OG/Twitter image uses category image ${category.image}.`,
    ];
    if (renderedTitle.length > 60) {
      notes.push(`Rendered title is ${renderedTitle.length} chars (>60) — may truncate in SERPs.`);
    }

    const base = buildPageAudit({
      path: `/categories/${category.slug}`,
      label: `Category · ${category.name}`,
      metadataTitle: `${category.name} | B2B Spare Parts`,
      metaDescription,
      metaKeywords: keywords,
      ogImage: category.image.endsWith(".svg") ? DEFAULT_OG_IMAGE : category.image,
      h1: category.name,
      headings: [
        { level: "H2", text: `Sourcing ${category.name}` },
        { level: "H3", text: "Featured Component Families" },
        { level: "H3", text: "Related Procurement Guides" },
        { level: "H3", text: "Sourcing Notes for Better RFQs" },
        { level: "H3", text: `What to Include in a ${category.name} RFQ` },
        { level: "H2", text: "Explore Related Categories" },
        ...relatedCategories.map((rc) => ({
          level: "H3" as const,
          text: rc.name,
        })),
        { level: "H2", text: `${category.name} FAQs` },
      ],
      schema: ["CollectionPage", "ItemList", "FAQPage", "BreadcrumbList"],
      faq: faqAudit(`${category.name} FAQs`, faqs),
      internalLinks: [
        `/categories (Breadcrumb; Explore Related Categories footer link)`,
        firstProductSlug
          ? `/products/${firstProductSlug} and other initial product cards (CatalogBrowser; /api/products for further pages)`
          : "/products/[slug] (initial product cards; CatalogBrowser; /api/products for further pages)",
        ...relatedCategories.map((rc) => `/categories/${rc.slug} (Related Category)`),
        ...relatedGuides.map((guide) => `/blog/${guide.slug} (Related Procurement Guide)`),
        "/request-a-quote (Open Full RFQ Form)",
      ],
      externalLinks: [
        `mailto:${SITE_CONFIG.email} (RFQ guidance copy)`,
        `mailto:${SITE_CONFIG.contactEmail} (general inquiries copy)`,
        "QuoteButton on hero and product cards → QuoteModal",
      ],
      ctas: [
        "Request Category Quote (hero QuoteButton)",
        "Open Full RFQ Form (/request-a-quote)",
        "Request a Quote on catalog ProductCards",
        "Explore Related Categories",
        "Read related guides",
      ],
      notes,
    });

    return {
      ...base,
      slug: category.slug,
      name: category.name,
      group: category.group,
      maker: category.maker ?? "",
      partCount: category.partCount,
      features: category.features,
      relatedCategorySlugs: relatedCategories.map((rc) => rc.slug),
      relatedGuideSlugs: relatedGuides.map((guide) => guide.slug),
      catalogSsrItems,
    };
  });
}

function buildIndustryPages(): IndustryAuditRow[] {
  return getIndustries().map((industry) => {
    const faqs = getIndustryFaqs(industry);
    const categories = getSiteCategoriesForIndustry(industry);
    const displayedCategories = categories.slice(0, 10);
    const relatedBrands = getBrandsForIndustry(industry.id);
    const relatedGuides = getGuidesForSiteCategories(
      categories.map((category) => category.slug),
      3
    );
    const metaDescription = truncateMeta(industry.description);
    const keywords = [
      `${industry.name} spare parts`,
      `${industry.name} parts supplier`,
      ...industry.keyParts.slice(0, 4),
    ];

    const base = buildPageAudit({
      path: `/industries/${industry.slug}`,
      label: `Industry · ${industry.name}`,
      metadataTitle: `${industry.name} Spare Parts | WirePump`,
      metaDescription,
      metaKeywords: keywords,
      h1: industry.name,
      headings: [
        { level: "H2", text: `How WirePump Supports ${industry.name}` },
        { level: "H3", text: "Typical Platforms & Equipment" },
        { level: "H3", text: "Frequently Requested Component Groups" },
        { level: "H3", text: "Sector RFQ Checklist" },
        { level: "H3", text: "Start a Sector RFQ" },
        { level: "H3", text: "Related Categories" },
        { level: "H3", text: "Related Brands" },
        { level: "H3", text: "Related Procurement Guides" },
        { level: "H2", text: `${industry.name} FAQs` },
      ],
      schema: ["CollectionPage", "ItemList", "FAQPage", "BreadcrumbList"],
      faq: faqAudit(`${industry.name} FAQs`, faqs),
      internalLinks: [
        "/request-a-quote (hero Open Full RFQ Form; sidebar Full RFQ Form)",
        ...(industry.platformSlugs ?? []).map(
          (slug) => `/categories/${slug} (Typical Platform & Equipment)`
        ),
        ...displayedCategories.map(
          (category) => `/categories/${category.slug} (Related Category)`
        ),
        "/categories (View all categories)",
        ...relatedBrands.map(
          (brand) => `/products?brand=${encodeURIComponent(brand.slug)} (Related Brand filter)`
        ),
        "/brands (All brands)",
        ...relatedGuides.map((guide) => `/blog/${guide.slug} (Related Procurement Guide)`),
        "/blog (All guides)",
      ],
      externalLinks: [
        `mailto:${SITE_CONFIG.email} (Start a Sector RFQ card)`,
        `mailto:${SITE_CONFIG.contactEmail} (Start a Sector RFQ card)`,
        "tel:+17137660381 (Start a Sector RFQ card)",
        "QuoteButton 'Start a Sector RFQ' / 'Request a Quote' → QuoteModal",
      ],
      ctas: [
        "Start a Sector RFQ (hero + sidebar QuoteButton)",
        "Open Full RFQ Form (/request-a-quote)",
        "View all categories (/categories)",
        "All brands (/brands)",
        "All guides (/blog)",
      ],
      notes: [
        `Rendered title duplicates the brand suffix: \`${industry.name} Spare Parts | WirePump | WirePump\` (${`${industry.name} Spare Parts | WirePump | WirePump`.length} chars) because metadata title includes "| WirePump" and the layout template appends it again.`,
        `Metadata description truncated from ${industry.description.length} source chars to ${metaDescription.length}.`,
        "Meta keywords field populated; ItemList schema includes displayed categories + related brands.",
      ],
    });

    return {
      ...base,
      slug: industry.slug,
      name: industry.name,
      partCount: industry.partCount,
      keyParts: industry.keyParts,
      platformSlugs: industry.platformSlugs ?? [],
      displayedCategorySlugs: displayedCategories.map((c) => c.slug),
      relatedBrandSlugs: relatedBrands.map((b) => b.slug),
      relatedGuideSlugs: relatedGuides.map((g) => g.slug),
    };
  });
}

function relatedGuidesForPost(post: BlogPost, allPosts: BlogPost[]): BlogPost[] {
  return allPosts
    .filter(
      (p) =>
        p.slug !== post.slug &&
        (p.category === post.category ||
          p.relatedCategorySlugs.some((s) =>
            post.relatedCategorySlugs.includes(s)
          ))
    )
    .concat(allPosts.filter((p) => p.slug !== post.slug))
    .filter((p, idx, arr) => arr.findIndex((x) => x.slug === p.slug) === idx)
    .slice(0, 3);
}

function buildBlogPages(): BlogAuditRow[] {
  const allPosts = getBlogs();
  const siteCategories = getSiteCategories();

  return allPosts.map((post) => {
    const metadataTitle = post.title.slice(0, 60);
    const metaDescription = post.description.slice(0, 160);
    const relatedCategories = siteCategories.filter((category) =>
      post.relatedCategorySlugs.includes(category.slug)
    );
    const relatedGuides = relatedGuidesForPost(post, allPosts);

    const base = buildPageAudit({
      path: `/blog/${post.slug}`,
      label: `Blog · ${post.title}`,
      metadataTitle,
      metaDescription,
      h1: post.title,
      headings: [
        ...post.sections.map((section) => ({
          level: "H2" as const,
          text: section.h2,
        })),
        { level: "H3", text: "WirePump Sourcing Desk (About the Author)" },
        { level: "H3", text: "Have part numbers ready for quotation?" },
        { level: "H2", text: "Related Part Categories" },
        { level: "H2", text: "Talk to the Sourcing Desk" },
        { level: "H2", text: "Related Guides" },
        { level: "H2", text: "Frequently Asked Questions" },
      ],
      schema: ["BlogPosting", "FAQPage", "BreadcrumbList"],
      faq: faqAudit("Frequently Asked Questions", BLOG_FAQS),
      internalLinks: [
        "/ (Breadcrumb Home) · /blog (Breadcrumb Blog; View all guides; Back to All Guides)",
        ...relatedCategories.map(
          (category) => `/categories/${category.slug} (Related Part Category)`
        ),
        ...relatedGuides.map((guide) => `/blog/${guide.slug} (Related Guide)`),
        "/request-a-quote (Open RFQ Form)",
        "In-page anchor links: #section-id for each H2 under 'In This Guide'",
      ],
      externalLinks: [
        `mailto:${SITE_CONFIG.email} (hero, author box, CTA, sidebar)`,
        `mailto:${SITE_CONFIG.contactEmail} (author box, CTA, sidebar)`,
        "tel:+17137660381 (CTA, sidebar)",
        "QuoteButton 'Request a Quote' → QuoteModal",
      ],
      ctas: [
        "Request a Quote (CTA QuoteButton)",
        "Open RFQ Form (/request-a-quote)",
        "In This Guide jump links",
        "Back to All Guides (/blog)",
      ],
      notes: [
        `Metadata title is post.title.slice(0, 60) = ${metadataTitle.length} chars; source title is ${post.title.length} chars${post.title.length > 60 ? " (truncated — may cut mid-word)" : ""}.`,
        "No meta keywords field.",
        `Breadcrumb list: Home → Blog → ${post.category} (category breadcrumb item currently points to /blog/${post.slug}).`,
        `BlogPosting schema includes headline, description, datePublished (${post.publishedAt}), dateModified (${post.updatedAt}), author/publisher Organization; image omitted.`,
        `Source relatedCategorySlugs: ${post.relatedCategorySlugs.join(", ")}; matched category pages.`,
      ],
    });

    return {
      ...base,
      slug: post.slug,
      title: post.title,
      category: post.category,
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
      readingMinutes: post.readingMinutes,
      rawRelatedSlugs: post.relatedCategorySlugs,
      matchedCategorySlugs: relatedCategories.map((c) => c.slug),
      relatedGuideSlugs: relatedGuides.map((g) => g.slug),
      sectionCount: post.sections.length,
    };
  });
}

function buildProductPages(): ProductAuditRow[] {
  return getAllProductSlugsForStatic(64).map((slug) => {
    const product = getProductBySlug(slug);
    if (!product) {
      throw new Error(`Audit builder could not load product slug ${slug}`);
    }
    const category = getSiteCategoryForProduct(product);
    const related = getRelatedProducts(product, 4);
    const faqs = getProductFaqs(product);
    const crossReferenceCount = product.crossReferences?.length ?? 0;
    const specificationCount = Object.keys(product.specifications || {}).length;
    const metadataTitle = `${product.partNumber} | ${product.displayTitle}`;
    const metaDescription = `Request a B2B quote for ${product.partNumber} (${product.displayTitle}) by ${product.manufacturer}. Confirm availability, condition, and paperwork from WirePump.`;

    const notes = [];
    if (metaDescription.length > 160) {
      notes.push(`Meta description is ${metaDescription.length} chars (>160) with no truncation.`);
    }
    if (`${metadataTitle} | WirePump`.length > 60) {
      notes.push(`Rendered title is ${`${metadataTitle} | WirePump`.length} chars (>60).`);
    }
    notes.push("Product schema intentionally omits offers, price, priceCurrency, availability, aggregateRating, and review (strict quotation-only B2B model).");

    const base = buildPageAudit({
      path: `/products/${product.slug}`,
      label: `Product · ${product.partNumber}`,
      metadataTitle,
      metaDescription,
      h1: product.displayTitle,
      headings: [
        { level: "H2", text: "Product Overview" },
        { level: "H2", text: `How ${product.partNumber} Is Verified & Quoted` },
        { level: "H2", text: "Identification & Reference Data" },
        { level: "H2", text: "Technical Specifications" },
        { level: "H2", text: "Condition & Documentation Options" },
        ...(crossReferenceCount > 0
          ? [{ level: "H2" as const, text: "Cross-Reference Identifiers" }]
          : []),
        { level: "H2", text: "Quotation Checklist" },
        { level: "H2", text: "Packaging, Lead Time & Export" },
        { level: "H3", text: "Need Urgent AOG Support?" },
        { level: "H2", text: "Related Spare Parts" },
        { level: "H2", text: `FAQs for ${product.partNumber}` },
      ],
      schema: ["Product", "FAQPage", "BreadcrumbList"],
      faq: faqAudit(`FAQs for ${product.partNumber}`, faqs),
      internalLinks: [
        category
          ? `/categories/${category.slug} (Breadcrumb + Back to ${category.name})`
          : "/products (Back to All Products)",
        "/products (Breadcrumb)",
        "/quality-compliance (Quality & Compliance link in verification section)",
        `/request-a-quote?partNumber=${encodeURIComponent(product.partNumber)}&productName=${encodeURIComponent(product.displayTitle)} (RFQ Form prefilled)`,
        ...related.map((item) => `/products/${item.slug} (Related Spare Part)`),
      ],
      externalLinks: [
        `mailto:${SITE_CONFIG.email} (QuoteButton compose, Packaging/Export card, AOG card)`,
        `mailto:${SITE_CONFIG.contactEmail} (Packaging/Export copy)`,
        "tel:+17137660381 (Urgent AOG Support card)",
      ],
      ctas: [
        "Request a Quote (hero + sidebar QuoteButton → QuoteModal)",
        "RFQ Form (prefilled /request-a-quote)",
        "Quality & Compliance (/quality-compliance)",
        "Back to category (/categories/[slug])",
        "Request a Quote on related product cards",
      ],
      notes,
    });

    return {
      ...base,
      slug: product.slug,
      partNumber: product.partNumber,
      displayTitle: product.displayTitle,
      manufacturer: product.manufacturer,
      brand: product.brand ?? "",
      categorySlug: category?.slug ?? "",
      categoryName: category?.name ?? "",
      nsn: product.nsn ?? "",
      cage: product.cage ?? "",
      relatedProductSlugs: related.map((item) => item.slug),
      crossReferenceCount,
      specificationCount,
    };
  });
}

function buildKeywordMap(
  corePages: PageAudit[],
  categoryPages: CategoryAuditRow[],
  industryPages: IndustryAuditRow[],
  blogPages: BlogAuditRow[]
): KeywordMapRow[] {
  const coreRows: Record<string, KeywordMapRow> = {
    "/": {
      page: "/",
      primary: "aviation and turbine spare parts supplier",
      secondary:
        "aircraft spare parts supplier, gas turbine spare parts, turbine parts sourcing, aviation test equipment supplier, instrumentation and controls sourcing, aircraft parts RFQ",
      intent: "Commercial / Transactional",
      titleAlignment:
        "Strong — title + H1 aligned; meta keywords field populated",
    },
    "/about": {
      page: "/about",
      primary: "about WirePump aviation and turbine parts supply",
      secondary:
        "Houston B2B quotation supplier, independent sourcing partner, multi-category BOM sourcing",
      intent: "Navigational / Trust",
      titleAlignment:
        "Good — title names About WirePump; no meta keywords field",
    },
    "/categories": {
      page: "/categories",
      primary: "aviation and turbine spare parts categories",
      secondary:
        "product category directory, sourcing categories, platform groups, turbine parts, aircraft spare parts",
      intent: "Commercial / Navigational",
      titleAlignment:
        "Good — title names Product Categories; no meta keywords field",
    },
    "/products": {
      page: "/products",
      primary: "search aviation and turbine spare parts",
      secondary:
        "parts catalog, NSN lookup, CAGE code search, OEM brand filter, quotation-based catalog",
      intent: "Transactional",
      titleAlignment:
        "Strong — title mentions Products Catalog + Search; no meta keywords field",
    },
    "/brands": {
      page: "/brands",
      primary: "aviation and turbine OEM brands directory",
      secondary:
        "OEM brand references, brand groups, GE, Pratt & Whitney, Siemens, Honeywell, ABB, Woodward",
      intent: "Commercial / Navigational",
      titleAlignment:
        "Good — title names Brands & Manufacturers Directory; no meta keywords field",
    },
    "/industries": {
      page: "/industries",
      primary: "industries served aviation and energy supply",
      secondary:
        "power generation, oil & gas, marine & offshore, commercial aviation MRO, helicopter & rotorcraft, government & defense supply",
      intent: "Commercial / Informational",
      titleAlignment:
        "Good — title aligns with H1; no meta keywords field",
    },
    "/quality-compliance": {
      page: "/quality-compliance",
      primary: "aviation spare parts quality and compliance",
      secondary:
        "CoC traceability, condition definitions, release documentation, export packing, counterfeit prevention",
      intent: "Informational / Trust",
      titleAlignment:
        "Good — title aligns with H1; no meta keywords field",
    },
    "/blog": {
      page: "/blog",
      primary: "aviation and turbine procurement guides",
      secondary:
        "how to write an RFQ, AOG procurement playbook, legacy parts obsolescence, hot-section sourcing, condition codes",
      intent: "Informational / AEO",
      titleAlignment:
        "Good — title aligns with H1; no meta keywords field",
    },
    "/faq": {
      page: "/faq",
      primary: "WirePump aviation and turbine supply FAQ",
      secondary:
        "quotation workflow, documentation, AOG requests, global shipping, condition definitions",
      intent: "Informational / Support",
      titleAlignment:
        "Good — title aligns with H1; no meta keywords field",
    },
    "/contact": {
      page: "/contact",
      primary: "contact WirePump Houston sales desk",
      secondary:
        "aviation spare parts quote contact, +1 713-766-0381, sales@wirepump.com, contactus@wirepump.com",
      intent: "Navigational / Transactional",
      titleAlignment:
        "Good — title aligns with H1; no meta keywords field",
    },
    "/request-a-quote": {
      page: "/request-a-quote",
      primary: "aircraft and turbine parts request a quote",
      secondary:
        "B2B RFQ form, multi-line BOM inquiry, turbine parts quote form, AOG RFQ",
      intent: "Transactional",
      titleAlignment:
        "Good — title aligns with H1; no meta keywords field",
    },
    "/sitemap": {
      page: "/sitemap",
      primary: "WirePump sitemap site directory",
      secondary:
        "aviation spare parts directory, turbine parts categories, XML sitemap index",
      intent: "Navigational",
      titleAlignment:
        "Good — title aligns with H1; meta keywords field populated",
    },
  };

  const coreKeywords = corePages.map((page) => coreRows[page.path]);

  const industryKeywords: KeywordMapRow[] = industryPages.map((industry) => ({
    page: industry.path,
    primary: `${industry.name.toLowerCase()} spare parts`,
    secondary: [
      `${industry.name.toLowerCase()} parts supplier`,
      ...industry.keyParts.slice(0, 4),
    ].join(", "),
    intent: "Commercial / Sector",
    titleAlignment: `Good — title "${industry.metadataTitle}" + H1 "${industry.name}"; meta keywords field populated — duplicate | WirePump suffix flagged`,
  }));

  const blogKeywords: KeywordMapRow[] = blogPages.map((post) => {
    const map: Record<string, { primary: string; secondary: string }> = {
      "legacy-parts-obsolescence-sourcing-guide": {
        primary: "legacy parts obsolescence sourcing guide",
        secondary:
          "obsolete aviation part numbers, supersession documentation, alternate part approval",
      },
      "aog-procurement-playbook": {
        primary: "AOG procurement playbook",
        secondary:
          "aircraft on ground sourcing, urgent turbine outage parts, AOG RFQ, condition codes",
      },
      "gas-turbine-hot-section-sourcing-guide": {
        primary: "gas turbine hot section sourcing guide",
        secondary:
          "turbine blades, nozzles, combustion liners, transition pieces, hot gas path",
      },
      "condition-codes-and-release-documentation-guide": {
        primary: "aviation condition codes and release documentation",
        secondary:
          "serviceable, overhauled, as-removed, CoC, traceability records, 8130-3",
      },
      "how-to-write-an-rfq-for-aircraft-and-turbine-spare-parts": {
        primary: "how to write an RFQ for aircraft and turbine spare parts",
        secondary:
          "RFQ checklist, part number dash revision, documentation requirements, quantity condition",
      },
      "fuel-and-hydraulic-pump-sourcing-guide": {
        primary: "fuel and hydraulic pump sourcing guide",
        secondary:
          "fuel pump, lube oil pump, hydraulic pump, fluid-system components, overhaul",
      },
      "mil-spec-wire-harness-sourcing-guide": {
        primary: "mil-spec wire harness sourcing guide",
        secondary:
          "aircraft wire harness, connectors, MIL-SPEC cable assemblies, pinouts",
      },
      "avionics-and-control-electronics-sourcing-guide": {
        primary: "avionics and control electronics sourcing guide",
        secondary:
          "avionics LRUs, control cards, instrumentation electronics, modification status",
      },
    };
    const keywords = map[post.slug] ?? {
      primary: post.title.toLowerCase(),
      secondary: post.category,
    };

    return {
      page: post.path,
      primary: keywords.primary,
      secondary: keywords.secondary,
      intent: "Informational / AEO",
      titleAlignment: `Good — H1 uses full title; metadata title is first 60 chars (${post.metadataTitle.length}); no meta keywords field`,
    };
  });

  const categoryKeywords: KeywordMapRow[] = categoryPages.map((category) => ({
    page: category.path,
    primary: `${category.name.toLowerCase()} supplier`,
    secondary: [
      category.group,
      ...(category.maker ? [`${category.maker} parts`] : []),
      ...category.features.slice(0, 3),
    ].join(", "),
    intent: "Commercial / Transactional",
    titleAlignment: `Strong — title "${category.name} | B2B Spare Parts" + H1 "${category.name}"; meta keywords field populated`,
  }));

  const templateKeywords: KeywordMapRow[] = [
    {
      page: "/products/[slug]",
      primary: "OEM part number + component description",
      secondary:
        "NSN, CAGE, manufacturer/brand, cross-reference identifiers, condition and documentation",
      intent: "Transactional / B2B RFQ",
      titleAlignment:
        "Strong for short names — title `${partNumber} | ${displayTitle}`; no meta keywords field; many long rendered titles exceed 60 chars",
    },
    {
      page: "/products?brand=[slug]",
      primary: "OEM brand spare parts filter",
      secondary:
        "brand-filtered catalog, category + brand combination, part number search",
      intent: "Commercial / Navigational",
      titleAlignment:
        "Weak — query filter views share /products metadata and canonical; not in XML sitemap; consider brand landing pages",
    },
  ];

  return [
    ...coreKeywords,
    ...industryKeywords,
    ...blogKeywords,
    ...categoryKeywords,
    ...templateKeywords,
  ];
}

function buildSchemaInventory(): SchemaInventoryRow[] {
  return [
    {
      type: "Organization",
      builder: "buildOrganizationSchema() — app/layout.tsx",
      scope: "Global — emitted on every page (including this protected page)",
      requiredFields:
        "name, legalName, url, logo, description, email, telephone, areaServed, knowsAbout[], address (PostalAddress), contactPoint[] (sales + customer service)",
      omittedFields:
        "sameAs (LinkedIn placeholder not wired), founder, foundingDate, numberOfEmployees, taxID/vatID",
      status: "Active",
    },
    {
      type: "WebSite + SearchAction",
      builder: "buildWebsiteSchema() — app/layout.tsx",
      scope: "Global — emitted on every page",
      requiredFields:
        "name, description, url, inLanguage en-US, publisher Organization, potentialAction SearchAction target /products?q={search_term_string}",
      omittedFields: "none",
      status: "Active",
    },
    {
      type: "BreadcrumbList",
      builder: "buildBreadcrumbSchema() — Breadcrumbs component",
      scope:
        "All internal pages except Home: /about, /categories, /categories/[slug], /products, /products/[slug], /brands, /industries, /industries/[slug], /quality-compliance, /blog, /blog/[slug], /faq, /contact, /request-a-quote, /sitemap",
      requiredFields: "itemListElement[] with position, name, item (absolute URL)",
      omittedFields: "none; Home intentionally has no BreadcrumbList",
      status: "Active",
    },
    {
      type: "FAQPage",
      builder: "buildFaqSchema() — FaqAccordion component (JSON-LD script)",
      scope:
        "Home, About, Categories hub, Categories/[slug], Products, Products/[slug], Brands, Industries, Industries/[slug], Quality & Compliance, Blog hub, Blog/[slug], FAQ hub (limited to HOME_FAQS while visible page renders all sections), Contact, Request a Quote — across category, industry, blog, and product URL families",
      requiredFields: "inLanguage, mainEntity[] Question(name, acceptedAnswer Answer(text))",
      omittedFields:
        "FAQ hub only emits HOME_FAQS while the visible page renders the full FAQ set across all sections",
      status: "Active",
    },
    {
      type: "CollectionPage + ItemList (directories)",
      builder: "buildDirectorySchema()",
      scope: "/categories (category items), /brands (brand items), /industries (industry items), /industries/[slug] (displayed categories + related brand filter URLs), /sitemap (core + categories + industries + blogs + sitemap chunks)",
      requiredFields: "@id #collection, name, description, url, inLanguage, isPartOf WebSite, mainEntity ItemList (numberOfItems + itemListElement position/name/url)",
      omittedFields:
        "/sitemap ItemList includes core pages, categories, industries, blogs, and sitemap chunks; brand filter URLs are linked in HTML but intentionally not added to ItemList",
      status: "Active",
    },
    {
      type: "CollectionPage + ItemList (category detail)",
      builder: "buildCollectionSchema()",
      scope: "/categories/[slug] (category pages; ItemList covers the initial SSR product cards per category)",
      requiredFields:
        "name, description, url, inLanguage, isPartOf WebSite, mainEntity ItemList (itemListOrder ascending, itemListElement position/name/url)",
      omittedFields: "no numberOfItems in category collection schema; additional catalog results beyond the SSR set are handled client-side via /api/products",
      status: "Active",
    },
    {
      type: "Product",
      builder: "buildProductSchema()",
      scope: "/products/[slug] (product URL family; a static subset is prerendered)",
      requiredFields:
        "name (`${partNumber} - ${displayTitle}`), sku, mpn, description, brand Brand, manufacturer Organization, category, url, additionalProperty PropertyValue NSN when present",
      omittedFields:
        "offers/price/priceCurrency/availability, aggregateRating, review — deliberately omitted to comply with quotation-only B2B model (no fabricated prices, stock, or ratings); image omitted (records use technical icons)",
      status: "Active — compliant; rich-offer features intentionally unavailable",
    },
    {
      type: "BlogPosting",
      builder: "buildBlogPostingSchema()",
      scope: "/blog/[slug] (procurement guides)",
      requiredFields:
        "headline, description, datePublished, dateModified, inLanguage, author Organization, publisher Organization + logo ImageObject, mainEntityOfPage WebPage @id",
      omittedFields: "image, articleSection, keywords, wordCount, speakable",
      status: "Active",
    },
    {
      type: "ContactPage",
      builder: "buildContactPageSchema()",
      scope: "/contact",
      requiredFields:
        "name, url, inLanguage, description, mainEntity Organization (email, telephone, address PostalAddress, contactPoint sales + customer service)",
      omittedFields: "sameAs, openingHoursSpecification, geo",
      status: "Active",
    },
    {
      type: "Intentionally absent",
      builder: "—",
      scope: "Site-wide",
      requiredFields: "n/a",
      omittedFields:
        "Offer, AggregateOffer, Review, AggregateRating, LocalBusiness, ProductGroup, HowTo, VideoObject, Event, JobPosting",
      status: "Policy — no fabricated prices, reviews, ratings, or offers",
    },
  ];
}

function buildTechnicalAssets(manifestGeneratedAt: string): TechnicalAssetRow[] {
  return [
    {
      path: "/robots.txt",
      kind: "MetadataRoute robots (app/robots.ts)",
      status: "200 · generated",
      contentType: "text/plain",
      indexing: "Public crawl directives",
      cacheControl: "Framework default (route handler)",
      details:
        "User-agent * allow /; explicit allow for GPTBot, ClaudeBot, PerplexityBot, Google-Extended; disallow /seo-details, /seo-details/, /api/ for all; Sitemap: https://wirepump.com/sitemap.xml; Host: https://wirepump.com.",
    },
    {
      path: "/sitemap.xml",
      kind: "XML sitemap index (app/sitemap.xml/route.ts)",
      status: "200",
      contentType: "application/xml; charset=utf-8",
      indexing: "Public — submitted to search engines",
      cacheControl: "public, max-age=3600, s-maxage=3600",
      details:
        "Lists numbered child sitemaps using `<sitemap><loc>${SITE_CONFIG.url}/sitemaps/N.xml</loc><lastmod>${manifest.generatedAt}</lastmod></sitemap>`; every child entry receives the full ISO manifest timestamp.",
    },
    {
      path: "/sitemaps/[chunk].xml",
      kind: "Numbered child sitemaps (app/sitemaps/[chunk]/route.ts)",
      status: "200 for chunks 0–6; 404 for invalid/unknown chunks",
      contentType: "application/xml; charset=utf-8",
      indexing: "Public — all URLs indexable (except noindex never included)",
      cacheControl: "public, max-age=3600, s-maxage=3600",
      details:
        "Chunk 0 core pages · 1 categories · 2 industries · 3 blog · 4–6 products. Each URL includes loc, lastmod, changefreq, priority. Product chunk size stays under the standard sitemap URL protocol limit.",
    },
    {
      path: "/llms.txt",
      kind: "Static AI/entity summary (public/llms.txt)",
      status: "200 · static",
      contentType: "text/plain; charset=utf-8",
      indexing: "Public — linked from Footer and allowed in robots.txt",
      cacheControl: "Static asset default",
      details:
        "Entity summary: quotation-only B2B model, sales@wirepump.com vs contactus@wirepump.com, Houston NAP, sourcing categories, brand groups (with parts counts in the summary table), industries, guides, key page links, numbered sitemap structure, AI assistant notes. Hardcoded counts/domain (see recommendations).",
    },
    {
      path: "/favicon.ico",
      kind: "Static favicon (app/favicon.ico)",
      status: "200",
      contentType: "image/x-icon",
      indexing: "Public",
      cacheControl: "Next.js static asset caching",
      details: "Browser tab icon for WirePump.",
    },
    {
      path: "/apple-icon.png",
      kind: "Static touch icon (app/apple-icon.png)",
      status: "200",
      contentType: "image/png",
      indexing: "Public",
      cacheControl: "Next.js static asset caching",
      details: "Apple touch icon.",
    },
    {
      path: "/images/*",
      kind: "Static image assets (logo, hero, category images)",
      status: "200",
      contentType: "image/png, image/jpeg, image/svg+xml (served AVIF/WebP via next/image)",
      indexing: "Public — referenced in OG/Twitter tags and schema",
      cacheControl: "public, max-age=31536000, immutable",
      details:
        "Logo /images/wirepump-logo.png used in Navbar, Footer, Organization.logo, BlogPosting.publisher.logo. Default OG image /images/hero-turbine.jpg 1200×630. Category images under /images/categories/*. next/image formats AVIF/WebP with minimumCacheTTL 2,592,000s. SVG-backed categories fall back to hero-turbine.jpg for OG.",
    },
    {
      path: "/api/products",
      kind: "JSON catalog query API (app/api/products/route.ts)",
      status: "200 JSON",
      contentType: "application/json",
      indexing: "Disallowed in robots.txt (/api/); not in sitemap",
      cacheControl: "public, s-maxage=300, stale-while-revalidate=600",
      details:
        "Query params: q, category (site slug, product:<id>, industry:<slug>, raw slug fallback), brand, page, pageSize (clamped 1..48, default 12). Returns items, page, pageSize, totalItems, totalPages, filters, facets (categories + brands).",
    },
    {
      path: "/api/inquiries",
      kind: "POST inquiry endpoint (app/api/inquiries/route.ts)",
      status: "201 JSON on valid submission; 400 on validation error",
      contentType: "application/json",
      indexing: "Disallowed in robots.txt (/api/); not in sitemap",
      cacheControl: "No explicit cache header (POST route handler)",
      details:
        "Zod validation: fullName (2–120), companyName (1–160), email, phone, country (2–80), inquiryType enum (Request a Quote, Product Information, Bulk Order Inquiry, Availability Inquiry, Technical Specification, Contact Sales), optional productName/partNumber/quantity, message (10–3000). The form then redirects directly to a pre-filled mailto: email to sales@wirepump.com without a reference ID or success screen.",
    },
    {
      path: "/seo-details",
      kind: "Protected internal SEO audit document (app/seo-details/page.tsx + proxy.ts)",
      status:
        "401 without Basic Auth; 503 if SEO_USER/SEO_PASSWORD missing (fail closed); 200 authenticated",
      contentType: "text/html; charset=utf-8",
      indexing:
        "X-Robots-Tag: noindex, nofollow, noarchive (proxy + next.config headers); metadata robots noindex,nofollow,nocache; robots.txt disallow /seo-details",
      cacheControl: "No public cache; auth-gated by proxy",
      details:
        "Matcher ['/seo-details', '/seo-details/:path*']; Basic Auth realm 'WirePump SEO Details'; excluded from sitemap and public navigation. This page is intentionally not linked from any public nav/footer.",
    },
    {
      path: "/not-found (404)",
      kind: "Custom not-found page (app/not-found.tsx)",
      status: "404",
      contentType: "text/html; charset=utf-8",
      indexing: "HTTP 404 — excluded from index",
      cacheControl: "Framework default",
      details:
        "H1 'Page or Part Reference Not Found'; links to / (Return Home) and /products (Search Catalog).",
    },
    {
      path: "Global HTTP headers (next.config.ts)",
      kind: "Response headers on all routes",
      status: "Applied",
      contentType: "n/a",
      indexing: "n/a",
      cacheControl:
        "/images/* immutable 1 year; /sitemap.xml + /sitemaps/* public 3600s",
      details:
        "X-Content-Type-Options: nosniff · X-Frame-Options: SAMEORIGIN · Referrer-Policy: strict-origin-when-cross-origin · Permissions-Policy: camera=(), microphone=(), geolocation=() · poweredByHeader: false · compress: true · output: standalone. /seo-details(.*) adds X-Robots-Tag: noindex, nofollow, noarchive.",
    },
    {
      path: "Metadata baseline (lib/seo.ts createPageMetadata)",
      kind: "Server metadata helper",
      status: "Applied to all indexable pages",
      contentType: "HTML <head>",
      indexing:
        "Self-referencing canonical to SITE_CONFIG.url (NEXT_PUBLIC_SITE_URL); robots index/follow with googleBot max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      cacheControl: "Static/ISR per route",
      details:
        "Open Graph: type website, locale en_US, url canonical, siteName WirePump, title, description, 1200×630 image. Twitter: summary_large_image with same title/description/image. metadataBase set in root layout; title template `%s | WirePump`; default title `WirePump | Aviation & Turbine Spare Parts Supplier`. No hreflang (single en-US site). manifest.generatedAt = " +
        manifestGeneratedAt +
        ".",
    },
  ];
}

function buildRecommendations(): RecommendationRow[] {
  return [
    {
      priority: "P1",
      area: "Metadata titles — industry & brands",
      finding:
        "Industry detail pages emit `${name} Spare Parts | WirePump` and the root layout template appends `| WirePump` again, rendering e.g. `Power Generation Spare Parts | WirePump | WirePump`. /brands renders `Brands & Manufacturers | WirePump Directory | WirePump`.",
      recommendation:
        "Remove the literal `| WirePump` from industry generateMetadata title (e.g. `${industry.name} Spare Parts & Sourcing` or `${industry.name} Spare Parts`) and shorten /brands metadata title to `Brands & Manufacturers Directory`. Let the layout template supply the single brand suffix.",
      impact:
        "Cleaner SERP titles, no duplicate brand token, fewer truncated titles on industry pages + brands hub.",
    },
    {
      priority: "P1",
      area: "Data copy — legacy brand wording",
      finding: "Multiple brand descriptions in data/brands.json still state 'sourced and verified by AGO Aviation' (including GE, Pratt & Whitney, Siemens, Honeywell, ABB, Flender). Descriptions are rendered on /brands brand cards.",
      recommendation:
        "Cleanse those brand descriptions in data/brands.json to WirePump-specific wording (and review any other legacy references), then re-run `npm run shard` and `npm run verify`.",
      impact:
        "Removes a competing/legacy company name from indexable brand content and preserves entity consistency (WirePump NAP and Organization schema).",
    },
    {
      priority: "P1",
      area: "Metadata descriptions — product pages",
      finding: "Many product meta descriptions exceed 160 chars because partNumber/displayTitle/manufacturer are interpolated without truncation.",
      recommendation:
        "Wrap the product metadata description in truncateMeta(..., 155 or 160) in app/products/[slug]/page.tsx generateMetadata, matching category and industry pages.",
      impact:
        "Consistent snippet length across product URLs; avoids mid-field truncation by search engines.",
    },
    {
      priority: "P2",
      area: "Metadata titles — dynamic length",
      finding: "Many rendered product titles and several category titles exceed 60 chars because part numbers/titles and the `| B2B Spare Parts | WirePump` suffix are not length-aware.",
      recommendation:
        "For products, build the title from partNumber + a word-boundary-truncated displayTitle (e.g. target <=60 rendered chars). For categories, drop `| B2B Spare Parts` on long names or truncate the category name in title only, keeping the full H1.",
      impact:
        "Higher chance the distinguishing OEM part number / category name survives SERP truncation.",
    },
    {
      priority: "P2",
      area: "Metadata titles — blog articles",
      finding:
        "generateMetadata uses post.title.slice(0, 60) for blog posts; several titles exceed 60 chars and are cut mid-word (`...and Combus`, `...Buyer's Guide t`, `...Beyond th`, `...Mod Stat`).",
      recommendation:
        "Add an explicit `metaTitle` field per blog post (<=55 chars, complete phrases) or use a word-boundary truncate helper instead of raw slice.",
      impact:
        "Professional SERP titles for all procurement guides; avoids broken words in search results.",
    },
    {
      priority: "P2",
      area: "Structured data — FAQ hub",
      finding: "The /faq page visibly renders the full FAQ set across sections, but its FAQPage JSON-LD only includes HOME_FAQS because includeSchema is true only on the first section.",
      recommendation:
        "Emit one FAQPage containing all visible FAQ questions (or a dedicated FAQPage per visible section on separate URLs), keeping schema in sync with on-page content; verify with Rich Results Test.",
      impact:
        "Improves AEO/answer-engine coverage for currently unmarked Q&As and avoids structured-data/visible-content mismatch.",
    },
    {
      priority: "P2",
      area: "Structured data — Product",
      finding:
        "Product schema intentionally omits offers/price/availability/aggregateRating/review (correct for quotation-only B2B) and also has no `image`; product URLs use the same pattern.",
      recommendation:
        "Keep price/offer/rating fields omitted. If verified product photos become available, add `image` (and `subjectOf` datasheet where applicable); do not add fabricated offers/ratings to chase rich snippets.",
      impact:
        "Retains strict quotation-only compliance while improving product entity clarity where real imagery exists.",
    },
    {
      priority: "P2",
      area: "Catalog page structure",
      finding:
        "/products renders H1 'Aviation & Turbine Spare Parts Catalog' followed by the client catalog toolbar/grid with no section H2; the only H2 on the page is the FAQ heading.",
      recommendation:
        "Add visible H2 heading(s) to the catalog region (e.g. 'Search & Filter Spare Parts Catalog') and to result groups if appropriate, keeping product count out of the catalog listings per quotation-only policy.",
      impact:
        "Clearer document outline for search engines and screen readers; better section-level relevance signals.",
    },
    {
      priority: "P2",
      area: "Crawl/indexation — product & brand URLs",
      finding:
        "Only a subset of product pages are statically prerendered; the remainder are dynamic and rely on sitemap chunks plus internal links. Brand cards / industry brand chips link to `/products?brand=[slug]` query URLs that share /products metadata/canonical and are absent from XML sitemaps.",
      recommendation:
        "Monitor GSC indexing for product chunks and consider ISR/caching for top product URLs. If brand long-tail queries matter, create indexable /brands/[slug] landing pages (unique title, description, H1, CollectionPage schema); otherwise document query-filter URLs as non-indexable.",
      impact:
        "Improved crawl efficiency for product records and a deliberate decision on brand long-tail coverage.",
    },
    {
      priority: "P2",
      area: "Category SEO — page count & meta coverage",
      finding:
        "Category pages are statically generated with unique titles, descriptions, keywords, H1, FAQ schema, and SSR product cards; some category descriptions exceed 155 chars and are safely truncated via truncateMeta, and several rendered titles exceed 60 chars.",
      recommendation:
        "Keep the category template; shorten the longest category names in metadata titles only (see title recommendation) and consider adding 1–2 unique comparison/FAQ lines per top category to differentiate thin templated sections.",
      impact:
        "Maintains strong category coverage while reducing title truncation and thin-content risk.",
    },
    {
      priority: "P2",
      area: "Social previews — category OG images",
      finding: "SVG-backed category pages use SVG category images, so generateMetadata falls back to the shared /images/hero-turbine.jpg OG image; the rest use category-specific images.",
      recommendation:
        "Provide 1200×630 raster (JPG/PNG) OG variants for SVG-backed categories and point metadata at those raster files.",
      impact:
        "Category-specific social cards for all category pages.",
    },
    {
      priority: "P3",
      area: "Blog article — breadcrumb target",
      finding:
        "Blog post Breadcrumbs use `{ name: post.category, path: `/blog/${post.slug}` }`, so the category crumb points to the current article (self URL) rather than /blog or a category archive.",
      recommendation:
        "Point the category breadcrumb to `/blog` (or introduce topic archive routes) so the trail is Home → Blog → Article.",
      impact:
        "Cleaner breadcrumb hierarchy in SERPs and consistent BreadcrumbList schema.",
    },
    {
      priority: "P3",
      area: "Structured data — BlogPosting",
      finding:
        "BlogPosting schema has headline, dates, author, publisher, and mainEntityOfPage but no `image`, `articleSection`, or `keywords`; no per-article OG images exist.",
      recommendation:
        "Add a 1200×630 OG image per guide or a branded default guide image, then include `image`, `articleSection` (post.category), and `keywords` in BlogPosting schema.",
      impact:
        "Richer article previews and clearer topical signals for procurement guides.",
    },
    {
      priority: "P3",
      area: "Entity signals — social profiles",
      finding:
        "SITE_CONFIG.social.linkedin is set to the generic https://www.linkedin.com and is neither rendered in the UI nor added to Organization `sameAs`.",
      recommendation:
        "Add the verified WirePump company LinkedIn URL (or remove the placeholder) and reference it in Organization `sameAs` and Footer social link; avoid adding placeholder URLs.",
      impact:
        "Stronger knowledge-panel/entity association for WirePump.",
    },
    {
      priority: "P3",
      area: "Meta keywords consistency",
      finding:
        "Meta keywords are populated only on selected core pages, category pages, industry pages, and /sitemap; other core pages, blog articles, and product pages omit the field.",
      recommendation:
        "Treat meta keywords as optional (Google/Bing ignore them); either intentionally omit them site-wide or populate them via createPageMetadata for consistency/documentation — do not rely on them for ranking.",
      impact:
        "Consistent metadata audit trail; no expected ranking change.",
    },
    {
      priority: "P3",
      area: "llms.txt & robots.txt maintenance",
      finding:
        "public/llms.txt hardcodes https://wirepump.com, catalog totals, brand group counts, industry and guide tallies, and numbered sitemap chunks; robots.txt emits a `Host` directive (non-standard for Google).",
      recommendation:
        "Regenerate llms.txt from SITE_CONFIG/data on each data refresh (or keep a documented checklist alongside `npm run shard`); optionally drop `Host` if only Google/Bing matter.",
      impact:
        "Prevents drift between AI-facing entity facts and the live data/domain configuration.",
    },
    {
      priority: "P3",
      area: "Operational note — home brand summary",
      finding:
        "Home intentionally omits Brand Coverage / Brand Groups at a Glance / Brand Group Summary table per requirement; the brand-group summary (groups and leading brands only) remains on /categories, /brands, and /llms.txt, and Home retains brand coverage messaging in the Brands & Turbine Platforms Supported section.",
      recommendation:
        "No change required. Preserve this separation in future edits and keep verify-site.js assertions passing.",
      impact:
        "Maintains current home layout requirement while preserving brand-group data elsewhere.",
    },
  ];
}

function buildSitemapChunks(): SitemapChunkAuditRow[] {
  const chunks = getSitemapChunks();
  const categories = getSiteCategories();
  const industries = getIndustries();
  const blogs = getBlogs();
  const productIndex = getProductIndex();
  let productOffset = 0;

  return chunks.map((chunk) => {
    const kind = chunk.kind ?? "products";
    let sampleUrl = `${SITE_CONFIG.url}/`;
    let changefreq = "weekly";
    let priority = "0.7";
    let lastmodRule = "item.updatedAt (ISO) fallback manifest.generatedAt";

    if (kind === "static") {
      sampleUrl = `${SITE_CONFIG.url}/`;
      changefreq = "Daily/weekly/monthly per page (home weekly, products daily)";
      priority = "0.5 – 1.0";
      lastmodRule = "manifest.generatedAt for all static URLs";
    } else if (kind === "categories") {
      sampleUrl = `${SITE_CONFIG.url}/categories/${categories[0]?.slug ?? ""}`;
      changefreq = "weekly";
      priority = "0.85";
      lastmodRule = "manifest.generatedAt for all category URLs";
    } else if (kind === "industries") {
      sampleUrl = `${SITE_CONFIG.url}/industries/${industries[0]?.slug ?? ""}`;
      changefreq = "monthly";
      priority = "0.8";
      lastmodRule = "manifest.generatedAt for all industry URLs";
    } else if (kind === "blog") {
      sampleUrl = `${SITE_CONFIG.url}/blog/${blogs[0]?.slug ?? ""}`;
      changefreq = "monthly";
      priority = "0.75";
      lastmodRule = "post.updatedAt (yyyy-mm-dd → T00:00:00.000Z) fallback manifest.generatedAt";
    } else if (kind === "products") {
      const sampleSlug = productIndex[productOffset]?.slug ?? productIndex[0]?.slug ?? "";
      sampleUrl = `${SITE_CONFIG.url}/products/${sampleSlug}`;
      productOffset += chunk.urlCount;
      changefreq = "weekly";
      priority = "0.7";
      lastmodRule = "item.updatedAt (ISO) fallback manifest.generatedAt";
    }

    return {
      chunkId: chunk.chunkId,
      kind,
      file: chunk.file || "—",
      urlCount: chunk.urlCount,
      sampleUrl,
      changefreq,
      priority,
      lastmodRule,
    };
  });
}

function buildExternalLinks(): LinkRow[] {
  return [
    {
      label: "Phone — sales desk",
      href: "tel:+17137660381",
      placement:
        "Navbar utility bar, Home AOG desk card, Contact page, FAQ hero, Request a Quote AOG card, Category detail RFQ notes, Industry detail RFQ card, Product detail AOG card, Blog article CTA/sidebar, Chatbot widget",
      notes: `Formatted as ${SITE_CONFIG.phone}; consistent NAP across UI and Organization/ContactPage schema.`,
    },
    {
      label: "Sales & RFQ email",
      href: "mailto:sales@wirepump.com",
      placement:
        "Home hero button label + bottom CTA, About Corporate Contact, Categories multi-line RFQ copy, Category detail RFQ notes, Industry detail RFQ card, Product detail packaging/AOG cards, Blog article author/CTA/sidebar, FAQ hero, Contact routing, Request a Quote, Chatbot widget, Footer procurement copy",
      notes:
        "Primary quotation mailbox. QuoteButton also offers Gmail/Outlook/Yahoo compose links pre-addressed to sales@wirepump.com.",
    },
    {
      label: "General inquiries email",
      href: "mailto:contactus@wirepump.com",
      placement:
        "Navbar utility bar (desktop), Home bottom CTA, Categories hub copy, Category detail RFQ notes, Industry detail RFQ card, Product detail packaging card + InquiryForm, Blog article author/CTA/sidebar, FAQ hero, Contact routing, Request a Quote, Chatbot widget, Sitemap page copy",
      notes: "Non-RFQ / administrative correspondence; matches Organization second contactPoint.",
    },
    {
      label: "Gmail compose (QuoteModal option)",
      href: "https://mail.google.com/mail/?view=cm&fs=1&to=sales%40wirepump.com&su=...&body=...",
      placement: "QuoteModal opened by any QuoteButton / Request a Quote CTA",
      notes:
        "User-initiated webmail compose; pre-fills recipient sales@wirepump.com, subject, and structured body. Not a crawlable outbound editorial link.",
    },
    {
      label: "Outlook compose (QuoteModal option)",
      href: "https://outlook.live.com/mail/0/deeplink/compose?to=sales%40wirepump.com&subject=...&body=...",
      placement: "QuoteModal",
      notes: "User-initiated webmail compose alternative.",
    },
    {
      label: "Yahoo Mail compose (QuoteModal option)",
      href: "https://compose.mail.yahoo.com/?to=sales%40wirepump.com&subject=...&body=...",
      placement: "QuoteModal",
      notes: "User-initiated webmail compose alternative.",
    },
    {
      label: "LinkedIn (configured, not rendered)",
      href: SITE_CONFIG.social.linkedin,
      placement: "SITE_CONFIG.social.linkedin only — not in UI, Footer, or Organization sameAs",
      notes:
        "Currently the generic https://www.linkedin.com placeholder. Add verified company page URL before exposing it.",
    },
  ];
}

function buildInternalLinkHub(): LinkRow[] {
  const categories = getSiteCategories();
  const featuredCategories = [...categories]
    .sort((a, b) => b.partCount - a.partCount)
    .slice(0, 8);

  return [
    {
      label: "Logo → Home",
      href: "/",
      placement: "Navbar logo (every page) + Footer",
      notes: "WirePump logo preserved with alt 'WirePump Aviation & Turbine Supply'.",
    },
    {
      label: "Primary navigation",
      href: "/ · /categories · /products · /brands · /quality-compliance · /blog · /about · /contact",
      placement: "Navbar desktop + mobile drawer (MAIN_NAV order)",
      notes: "Top-level navigation links; active state via pathname startsWith.",
    },
    {
      label: "Footer — company links",
      href: "/about · /products · /brands · /industries · /quality-compliance · /blog · /faq · /contact",
      placement: "Footer Company column (every page)",
      notes: "Company/navigation links.",
    },
    {
      label: "Footer — featured categories",
      href: featuredCategories.map((c) => `/categories/${c.slug}`).join(" · "),
      placement: "Footer Featured Product Categories column (every page)",
      notes:
        "Top categories by partCount via getFeaturedSiteCategories(); plus /categories (View all categories), /request-a-quote (Full RFQ Form), /sitemap, /sitemap.xml, /llms.txt.",
    },
    {
      label: "Floating Chatbot + Contact Us widgets",
      href: "/request-a-quote · /contact · /quality-compliance · /brands · /categories · /products · /about · /industries · /products?q=[query]",
      placement: "Fixed bottom-right floating employees on every page",
      notes:
        "Chatbot quick actions route users to RFQ, contact, catalog search, categories, brands, industries, about, quality, and guides; also exposes mailto/tel actions.",
    },
    {
      label: "Home → section hubs",
      href: "/categories · /products · /brands · /industries · /blog · /quality-compliance · /contact · /request-a-quote",
      placement:
        "Home sections: hero, Product Categories, Featured Spare Parts, Brands & Turbine Platforms Supported, Industries We Serve, Procurement Scenarios, Why Trust WirePump, Blog, FAQ, bottom CTA",
      notes:
        "Also links featured categories, featured products, featured brand filter URLs, industry pages, latest blog guides, and popular catalog queries.",
    },
    {
      label: "/categories hub directory",
      href: "/categories/[slug] (category pages)",
      placement: "CategoriesDirectory grid (search + platform group filter + pagination)",
      notes:
        "Links /brands, /products, /request-a-quote; Brand Group Summary table; FSG reference; FAQs.",
    },
    {
      label: "/categories/[slug] category template",
      href: "/products/[slug] (SSR cards) · /categories/[slug] (related) · /blog/[slug] (guides) · /categories · /request-a-quote",
      placement:
        "Category detail: hero, CatalogBrowser initial product cards, Related Procurement Guides, Explore Related Categories, RFQ inputs, FAQ",
      notes:
        "Category pages statically generated; catalog pagination/filter uses /api/products client-side.",
    },
    {
      label: "/brands hub directory",
      href: "/products?brand=[slug] (brand cards) · /products · /request-a-quote",
      placement:
        "BrandsDirectory (search + group filter + pagination), BrandGroupSummary table, support notes, FAQ",
      notes:
        "Brand filter URLs share /products metadata/canonical; not in XML sitemap. Recommendation to consider /brands/[slug] landing pages.",
    },
    {
      label: "/industries hub + /industries/[slug] template",
      href: "/industries/[slug] · /categories/[slug] (platforms + displayed categories) · /products?brand=[slug] (related brands) · /blog/[slug] (guides) · /brands · /categories · /blog · /request-a-quote",
      placement:
        "Industries hub cards + each sector page's main column and sidebar (Start a Sector RFQ, Typical Platforms, Related Categories, Related Brands, Related Guides)",
      notes:
        "ItemList schema mirrors displayed categories + related brand URLs.",
    },
    {
      label: "/products catalog",
      href: "/products/[slug] (SSR initial cards; client-side pages via /api/products) · /request-a-quote?partNumber=&productName= (from product page)",
      placement:
        "CatalogBrowser search/category/brand filters + ProductCard links + QuoteModal triggers",
      notes:
        "Filters update URL query params; pageSize clamped; no product total/count shown in listings.",
    },
    {
      label: "/products/[slug] product template",
      href: "/categories/[slug] · /products · /quality-compliance · /request-a-quote?partNumber=...&productName=... · /products/[slug] (related)",
      placement:
        "Breadcrumbs, hero RFQ Form, Product Overview, verification link, Packaging/AOG cards, Back to category, Related Spare Parts, FAQ",
      notes:
        "A static subset is prerendered; remaining product URLs rendered on demand and indexed via sitemap chunks 4–6.",
    },
    {
      label: "/blog hub + /blog/[slug] template",
      href: "/blog/[slug] · /categories/[slug] (Browse Related Part Categories) · /categories · /request-a-quote · /faq · /blog/[slug] (related guides) · /categories/[slug] (related categories)",
      placement:
        "Blog featured/grid cards, category chip cloud, article sidebar (Related Part Categories, Related Guides, Talk to Sourcing Desk), CTA, in-article TOC anchors",
      notes:
        "Breadcrumb on article currently points category crumb to self URL (/blog/[slug]) — see recommendation.",
    },
    {
      label: "/about · /quality-compliance · /contact · /request-a-quote · /faq · /sitemap",
      href:
        "/about → category pages + /contact · /quality-compliance → /request-a-quote + legacy guide · /contact → /request-a-quote + /quality-compliance · /request-a-quote → RFQ guide · /faq → /request-a-quote + /contact + /blog · /sitemap → all core pages + categories + industries + blogs + brand filters + XML chunks",
      placement: "Page bodies and sidebars",
      notes:
        "HTML sitemap is the central crawl hub; Footer appears on every page with company + featured categories + RFQ + sitemap links.",
    },
  ];
}

let cachedDocument: SeoAuditDocument | null = null;

export function buildSeoAuditDocument(): SeoAuditDocument {
  if (cachedDocument) return cachedDocument;

  const brandGroups = getBrandGroupSummaries();
  const blogs = getBlogs();
  const manifest = getShardManifest();
  const chunks = getSitemapChunks();
  const catalogCounts = getCatalogCounts();

  const totalSitemapUrls = chunks.reduce((sum, chunk) => sum + chunk.urlCount, 0);
  const corePages = buildCorePages();
  const categoryPages = buildCategoryPages();
  const industryPages = buildIndustryPages();
  const blogPages = buildBlogPages();
  const productPages = buildProductPages();

  const protectedPage = buildPageAudit({
    path: "/seo-details",
    label: "SEO Details (Protected, noindex)",
    metadataTitle: "Page-Wise SEO Details & Technical Audit",
    metaDescription:
      "Protected internal page-wise SEO documentation and technical audit for WirePump.",
    h1: "WirePump Page-Wise SEO Details & Technical Audit",
    headings: [
      { level: "H2", text: "1. Document Control & Global SEO Baseline" },
      { level: "H2", text: "2. Core Page-by-Page SEO Details" },
      { level: "H2", text: "3. Category Pages" },
      { level: "H2", text: "4. Industry Pages" },
      { level: "H2", text: "5. Blog / Procurement Guide Pages" },
      { level: "H2", text: "6. Product Pages" },
      { level: "H2", text: "7. XML & HTML Sitemap Coverage" },
      { level: "H2", text: "8. Structured Data (JSON-LD) Inventory" },
      { level: "H2", text: "9. Keyword Research & Page Mapping" },
      { level: "H2", text: "10. Internal Linking Architecture" },
      { level: "H2", text: "11. External Link Inventory" },
      { level: "H2", text: "12. Technical SEO Assets & Headers" },
      { level: "H2", text: "13. AEO / GEO / Entity Readiness Checklist" },
      { level: "H2", text: "14. Prioritized Optimization Recommendations" },
      { level: "H2", text: "15. Data Sources & Reproducibility" },
    ],
    schema: [],
    faq: null,
    internalLinks: [
      "Protected internal page — excluded from sitemap, robots.txt, Navbar, Footer, and all public navigation.",
      "Asset links in header: /sitemap.xml, /robots.txt, /llms.txt, /sitemap (HTML sitemap), /llms.txt",
    ],
    externalLinks: [],
    ctas: [
      "Print / Save as PDF (browser print)",
      "Open /sitemap.xml, /robots.txt, /llms.txt, /sitemap",
    ],
    notes: [
      "Protected by proxy.ts Basic Auth (SEO_USER / SEO_PASSWORD; fails closed with 503 if unset); matcher ['/seo-details', '/seo-details/:path*'].",
      "X-Robots-Tag: noindex, nofollow, noarchive applied by proxy and next.config headers; metadata robots noindex, nofollow, nocache.",
      "Server-rendered audit generated from the same authoritative data loaders used by the public site; no secrets are rendered.",
    ],
    noIndex: true,
  });

  const document: SeoAuditDocument = {
    generatedAt: manifest.generatedAt,
    counts: {
      totalSitemapUrls,
      products: manifest.totalProducts ?? 0,
      categories: catalogCounts.siteCategoryCount,
      industries: catalogCounts.industryCount,
      blogs: blogs.length,
      staticCorePages: chunks.find((chunk) => chunk.kind === "static")?.urlCount ?? 12,
      brandCount: catalogCounts.brandCount,
      brandGroupCount: catalogCounts.brandGroupCount,
      siteCategoryGroupCount: catalogCounts.siteCategoryGroupCount,
      fsgCategories: catalogCounts.fsgCategoryCount,
      productCategories: catalogCounts.productCategoryCount,
      partCategories: catalogCounts.partCategoryCount,
      staticProductPages: productPages.length,
      sitemapChunks: chunks.length,
    },
    global: {
      siteUrl: SITE_CONFIG.url,
      siteName: SITE_CONFIG.name,
      legalName: SITE_CONFIG.legalName,
      tagline: SITE_CONFIG.tagline,
      description: SITE_CONFIG.description,
      address: SITE_CONFIG.address.full,
      phone: SITE_CONFIG.phone,
      salesEmail: SITE_CONFIG.email,
      generalEmail: SITE_CONFIG.contactEmail,
      hours: SITE_CONFIG.hours,
      titleTemplate: `%s | ${SITE_CONFIG.name}`,
      defaultTitle: `${SITE_CONFIG.name} | Aviation & Turbine Spare Parts Supplier`,
      metadataBase: SITE_CONFIG.url,
      htmlLang: "en",
      ogLocale: "en_US",
      twitterCard: "summary_large_image",
      defaultOgImage: absoluteAsset(DEFAULT_OG_IMAGE),
      logoPath: "/images/wirepump-logo.png",
      manifestGeneratedAt: manifest.generatedAt,
      dataFiles: [
        "data/products.json",
        "data/brands.json",
        "data/categories.json",
        "data/site-categories.json",
        "data/blogs.json",
      ],
    },
    corePages,
    categoryPages,
    industryPages,
    blogPages,
    productPages,
    brandGroupSummary: brandGroups.map((group) => ({
      group: group.group,
      brandCount: group.brandCount,
      partCount: group.partCount,
      leaders: group.leaders.map((leader) => leader.name),
    })),
    technicalAssets: buildTechnicalAssets(manifest.generatedAt),
    keywordMap: buildKeywordMap(corePages, categoryPages, industryPages, blogPages),
    schemaInventory: buildSchemaInventory(),
    aeoChecklist: [
      "Direct-answer FAQ accordions with accessible buttons (aria-expanded) on hub and detail pages: Home, About, Categories hub/detail, Products hub/detail, Brands, Industries hub/detail, Quality & Compliance, Blog hub/articles, FAQ hub, Contact, Request a Quote.",
      "Question-based headings and scannable fact blocks across category, industry, product, and guide pages (e.g. 'How {partNumber} Is Verified & Quoted', '{Industry} FAQs', 'Sourcing {Category}').",
      "Factual /llms.txt describing the entity, quotation-only model, category and brand coverage (with parts counts in the summary table), industries, guides, key pages, and numbered sitemap structure.",
      "ItemList structured data on category, brand, industry, sitemap directories, and category detail pages; CollectionPage schema on all directory/detail families.",
      "Zero fabricated ratings, reviews, fixed prices, stock counts, or certifications anywhere in copy or schema; Product schema deliberately omits offers/aggregateRating/review.",
      "Consistent entity NAP: 12436 FM 1960 Rd W Unit #1480, Houston, TX 77065, USA; +1 713-766-0381; sales@wirepump.com; contactus@wirepump.com — repeated in Navbar, Footer, Contact, FAQ, Organization, WebSite, and ContactPage schema.",
      "AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended) explicitly allowed in robots.txt alongside general crawlers; /seo-details and /api/ disallowed.",
      "Self-referencing canonical tags on all indexable routes via createPageMetadata; metadataBase set to NEXT_PUBLIC_SITE_URL (https://wirepump.com).",
      "Numbered XML sitemap children /sitemaps/0.xml–6.xml under the standard sitemap URL limit with full ISO lastmod timestamps from manifest.generatedAt; /sitemap.xml index matches required `<sitemap><loc>…</loc><lastmod>…</lastmod></sitemap>` format.",
      "HTML sitemap (/sitemap) exposes core pages, categories, industries, guides, brand filters, and numbered XML chunks as a crawl hub.",
      "Glossary-style procurement guides include 'In This Guide' jump links, author box (WirePump Sourcing Desk), updated dates, related categories, and related guides.",
      "Single H1 per page with sequential H2/H3 hierarchy; one intentional exception is /products lacking a catalog-region H2 (recommendation noted).",
      "Quotation-only B2B policy is consistent across metadata, H1/H2 copy, FAQs, forms, and schema; no online checkout/cart routes exist.",
      "Home retains brand-coverage messaging in 'Brands & Turbine Platforms Supported' while the Brand Group Summary table (groups and leading brands only) lives on /categories, /brands, and /llms.txt (not on Home).",
      "Protected /seo-details page uses Basic Auth (proxy.ts), fails closed, sends X-Robots-Tag: noindex, nofollow, noarchive, and is excluded from robots/sitemaps/navigation.",
    ],
    recommendations: buildRecommendations(),
    externalLinkInventory: buildExternalLinks(),
    internalLinkHub: buildInternalLinkHub(),
    sitemapChunks: buildSitemapChunks(),
    protectedPage,
  };

  cachedDocument = document;
  return document;
}
