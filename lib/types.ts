export interface ProductSpecifications {
  material?: string;
  weight?: string;
  dimensions?: string;
  operatingTemp?: string;
  certifications?: string[];
  [key: string]: string | string[] | undefined;
}

export interface Product {
  id: string;
  nsn?: string;
  cage?: string;
  partNumber: string;
  description: string;
  shortDescription: string;
  fsg?: string;
  fsc?: string;
  category: string;
  categorySlug: string;
  sourceCategory?: string;
  manufacturer: string;
  brand?: string;
  manufacturerSlug?: string;
  condition?: string;
  stockStatus?: string;
  crossReferences?: string[];
  specifications?: ProductSpecifications;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
  slug: string;
  typeSlug?: string;
  type?: string;
  displayTitle: string;
  aliases?: string[];
  keywords?: string;
  recordDescription?: string;
  imageUrl?: string;
}

export interface ProductIndexItem {
  id: string;
  slug: string;
  partNumber: string;
  displayTitle: string;
  shortDescription: string;
  categorySlug: string;
  category: string;
  sourceCategory: string;
  brand: string;
  manufacturer: string;
  type: string;
  nsn: string;
  cage: string;
  fsg: string;
  condition: string;
  shard: string;
  updatedAt: string;
  tags?: string[];
  siteCategorySlug?: string;
  siteCategoryName?: string;
}

export interface CategorySourcingNote {
  title: string;
  body: string;
}

export interface SiteCategoryFilter {
  categorySlug: string;
  types?: string[];
}

export interface SiteCategory {
  id: string;
  name: string;
  slug: string;
  group: string;
  maker?: string;
  description: string;
  intro?: string;
  longDescription?: string;
  sourcingNotes?: CategorySourcingNote[];
  partCount: number;
  image: string;
  icon: string;
  features: string[];
  categorySlugs?: string[];
  categoryFilters?: SiteCategoryFilter[];
}

export interface FsgCategory {
  id: string;
  name: string;
  fsg: string;
  fsc: string;
  description: string;
  icon: string;
  partCount: number;
}

export interface IndustryItem {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  longDescription: string;
  partCount: number;
  keyParts: string[];
  rfqNote?: string;
  categorySlugs?: string[];
  platformSlugs?: string[];
  siteCategorySlugs?: string[];
  highlights?: string[];
}

export interface BrandItem {
  id: string;
  name: string;
  slug: string;
  group: string;
  count: number;
  categories: string[];
  description: string;
  aliases: string[];
  appCounts: Record<string, number>;
  apps: string[];
}

export interface BrandLeader {
  name: string;
  slug: string;
  count: number;
}

export interface BrandGroupSummary {
  group: string;
  brandCount: number;
  partCount: number;
  leaders: BrandLeader[];
}

export interface BlogSection {
  h2: string;
  paragraphs: string[];
  list?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  relatedCategorySlugs: string[];
  sections: BlogSection[];
}

export interface ShardManifest {
  generatedAt: string;
  shardSize: number;
  sitemapChunkSize: number;
  shardCount: number;
  sitemapChunkCount: number;
  productSitemapChunkCount?: number;
  categoryShardCount?: number;
  siteCategoryShardCount?: number;
  brandShardCount?: number;
  siteCategoryCount?: number;
  industryCount?: number;
  brandCount?: number;
  brandGroupCount?: number;
  categories: string[];
  sourceCategories?: string[];
  brands: string[];
  totalProducts?: number;
}

export type SitemapChunkKind = "static" | "categories" | "industries" | "blog" | "products";

export interface SitemapChunkEntry {
  chunkId: string;
  kind?: SitemapChunkKind;
  file: string;
  urlCount: number;
}

export interface SitemapChunkItem {
  slug: string;
  updatedAt: string;
}

export interface PaginatedProductsResponse {
  items: ProductIndexItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  filters: {
    q: string;
    category: string;
    brand: string;
  };
  facets: {
    categories: Array<{
      slug: string;
      name: string;
      type?: "site" | "product" | "industry";
      aliases?: string[];
    }>;
    brands: Array<{ slug: string; name: string; aliases?: string[] }>;
  };
}
