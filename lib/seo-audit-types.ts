export type SeoPageFamily = "core" | "category" | "industry" | "blog" | "product";

export interface SeoPageOption {
  path: string;
  label: string;
  family: SeoPageFamily;
}

export interface HeadingItem {
  level: "H1" | "H2" | "H3";
  text: string;
}

export interface FaqAudit {
  heading: string;
  count: number;
  schemaCount: number;
  sections?: string[];
}

export interface PageAudit {
  path: string;
  label: string;
  metadataTitle: string;
  metadataTitleLength: number;
  renderedTitle: string;
  renderedTitleLength: number;
  metaDescription: string;
  metaDescriptionLength: number;
  metaKeywords: string[];
  canonical: string;
  robots: string;
  ogImage: string;
  ogType: string;
  h1: string;
  headings: HeadingItem[];
  schema: string[];
  faq: FaqAudit | null;
  internalLinks: string[];
  externalLinks: string[];
  ctas: string[];
  notes: string[];
}

export interface CategoryAuditRow extends PageAudit {
  slug: string;
  name: string;
  group: string;
  maker: string;
  partCount: number;
  features: string[];
  relatedCategorySlugs: string[];
  relatedGuideSlugs: string[];
  catalogSsrItems: number;
}

export interface IndustryAuditRow extends PageAudit {
  slug: string;
  name: string;
  partCount: number;
  keyParts: string[];
  platformSlugs: string[];
  displayedCategorySlugs: string[];
  relatedBrandSlugs: string[];
  relatedGuideSlugs: string[];
}

export interface BlogAuditRow extends PageAudit {
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  rawRelatedSlugs: string[];
  matchedCategorySlugs: string[];
  relatedGuideSlugs: string[];
  sectionCount: number;
}

export interface ProductAuditRow extends PageAudit {
  slug: string;
  partNumber: string;
  displayTitle: string;
  manufacturer: string;
  brand: string;
  categorySlug: string;
  categoryName: string;
  nsn: string;
  cage: string;
  relatedProductSlugs: string[];
  crossReferenceCount: number;
  specificationCount: number;
}

export interface KeywordMapRow {
  page: string;
  primary: string;
  secondary: string;
  intent: string;
  titleAlignment: string;
}

export interface SchemaInventoryRow {
  type: string;
  builder: string;
  scope: string;
  requiredFields: string;
  omittedFields: string;
  status: string;
}

export interface TechnicalAssetRow {
  path: string;
  kind: string;
  status: string;
  contentType: string;
  indexing: string;
  cacheControl: string;
  details: string;
}

export interface RecommendationRow {
  priority: "P1" | "P2" | "P3";
  area: string;
  finding: string;
  recommendation: string;
  impact: string;
}

export interface LinkRow {
  label: string;
  href: string;
  placement: string;
  notes: string;
}

export interface SitemapChunkAuditRow {
  chunkId: string;
  kind: string;
  file: string;
  urlCount: number;
  sampleUrl: string;
  changefreq: string;
  priority: string;
  lastmodRule: string;
}

export interface SeoAuditDocument {
  generatedAt: string;
  counts: {
    totalSitemapUrls: number;
    products: number;
    categories: number;
    industries: number;
    blogs: number;
    staticCorePages: number;
    brandCount: number;
    brandGroupCount: number;
    siteCategoryGroupCount: number;
    fsgCategories: number;
    productCategories: number;
    partCategories: number;
    staticProductPages: number;
    sitemapChunks: number;
  };
  global: {
    siteUrl: string;
    siteName: string;
    legalName: string;
    tagline: string;
    description: string;
    address: string;
    phone: string;
    salesEmail: string;
    generalEmail: string;
    hours: string;
    titleTemplate: string;
    defaultTitle: string;
    metadataBase: string;
    htmlLang: string;
    ogLocale: string;
    twitterCard: string;
    defaultOgImage: string;
    logoPath: string;
    manifestGeneratedAt: string;
    dataFiles: string[];
  };
  corePages: PageAudit[];
  categoryPages: CategoryAuditRow[];
  industryPages: IndustryAuditRow[];
  blogPages: BlogAuditRow[];
  productPages: ProductAuditRow[];
  brandGroupSummary: Array<{
    group: string;
    brandCount: number;
    partCount: number;
    leaders: string[];
  }>;
  technicalAssets: TechnicalAssetRow[];
  keywordMap: KeywordMapRow[];
  schemaInventory: SchemaInventoryRow[];
  aeoChecklist: string[];
  recommendations: RecommendationRow[];
  externalLinkInventory: LinkRow[];
  internalLinkHub: LinkRow[];
  sitemapChunks: SitemapChunkAuditRow[];
  protectedPage: PageAudit;
}
