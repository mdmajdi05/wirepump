import fs from "node:fs";
import path from "node:path";
import type { Product, ProductIndexItem } from "./types";

export interface CuratedEntry {
  name: string;
  slug: string;
}

interface ParsedCuratedIndex {
  mtimeMs: number;
  entries: CuratedEntry[];
  slugSet: Set<string>;
  nameSet: Set<string>;
}

const CATEGORIES_JS_PATH = path.join(process.cwd(), "data", "categories.js");
const BRANDS_JS_PATH = path.join(process.cwd(), "data", "brands.js");

let cachedCategories: ParsedCuratedIndex | null = null;
let cachedBrands: ParsedCuratedIndex | null = null;

function norm(value: string | undefined | null): string {
  return String(value ?? "").trim().toLowerCase();
}

export function slugifyValue(value: string | undefined | null): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseJsExportArray(filePath: string): CuratedEntry[] {
  const raw = fs.readFileSync(filePath, "utf8");
  const start = raw.indexOf("[");
  const end = raw.lastIndexOf("]");
  if (start === -1 || end === -1 || end <= start) return [];

  let arrayLiteral = raw.slice(start, end + 1);
  // Tolerate trailing commas in manually edited JS arrays
  arrayLiteral = arrayLiteral.replace(/,\s*([}\]])/g, "$1");

  const parsed = JSON.parse(arrayLiteral) as Array<{
    name?: unknown;
    slug?: unknown;
  }>;
  if (!Array.isArray(parsed)) return [];

  const out: CuratedEntry[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== "object") continue;
    const name = String(item.name ?? "").trim();
    const slug = norm(String(item.slug ?? "")) || slugifyValue(name);
    if (!name && !slug) continue;
    out.push({ name: name || slug, slug });
  }
  return out;
}

function loadIndex(
  filePath: string,
  prev: ParsedCuratedIndex | null
): ParsedCuratedIndex | null {
  try {
    const stat = fs.statSync(filePath);
    if (prev && prev.mtimeMs === stat.mtimeMs) {
      return prev;
    }
    const entries = parseJsExportArray(filePath);
    const slugSet = new Set<string>();
    const nameSet = new Set<string>();
    for (const entry of entries) {
      if (entry.slug) slugSet.add(norm(entry.slug));
      if (entry.name) {
        nameSet.add(norm(entry.name));
        const nameSlug = slugifyValue(entry.name);
        if (nameSlug) slugSet.add(nameSlug);
      }
    }
    return { mtimeMs: stat.mtimeMs, entries, slugSet, nameSet };
  } catch {
    return null;
  }
}

export function getCuratedCategoriesIndex(): ParsedCuratedIndex | null {
  cachedCategories = loadIndex(CATEGORIES_JS_PATH, cachedCategories);
  return cachedCategories;
}

export function getCuratedBrandsIndex(): ParsedCuratedIndex | null {
  cachedBrands = loadIndex(BRANDS_JS_PATH, cachedBrands);
  return cachedBrands;
}

export function isCategoryInCuratedJs(cat: {
  slug?: string;
  name?: string;
  categorySlugs?: string[];
  aliases?: string[];
}): boolean {
  const index = getCuratedCategoriesIndex();
  if (!index) return true;

  if (cat.slug && index.slugSet.has(norm(cat.slug))) return true;
  if (cat.name && index.nameSet.has(norm(cat.name))) return true;
  if (cat.name && index.slugSet.has(slugifyValue(cat.name))) return true;

  for (const s of cat.categorySlugs ?? []) {
    if (index.slugSet.has(norm(s))) return true;
  }
  for (const a of cat.aliases ?? []) {
    if (index.slugSet.has(norm(a)) || index.nameSet.has(norm(a))) return true;
  }
  return false;
}

export function isBrandInCuratedJs(brand: {
  slug?: string;
  name?: string;
  aliases?: string[];
}): boolean {
  const index = getCuratedBrandsIndex();
  if (!index) return true;

  if (brand.slug && index.slugSet.has(norm(brand.slug))) return true;
  if (brand.name && index.nameSet.has(norm(brand.name))) return true;
  if (brand.name && index.slugSet.has(slugifyValue(brand.name))) return true;

  for (const a of brand.aliases ?? []) {
    if (
      index.slugSet.has(norm(a)) ||
      index.nameSet.has(norm(a)) ||
      index.slugSet.has(slugifyValue(a))
    ) {
      return true;
    }
  }
  return false;
}

export function isCategoryFilterAllowedInJs(filterValue: string): boolean {
  const index = getCuratedCategoriesIndex();
  if (!index) return true;
  const normalized = norm(filterValue);
  if (!normalized || normalized === "all") return true;
  if (normalized.startsWith("product:") || normalized.startsWith("industry:")) {
    return true;
  }
  return index.slugSet.has(normalized) || index.nameSet.has(normalized);
}

export function isBrandFilterAllowedInJs(filterValue: string): boolean {
  const index = getCuratedBrandsIndex();
  if (!index) return true;
  const normalized = norm(filterValue);
  if (!normalized || normalized === "all") return true;
  return (
    index.slugSet.has(normalized) ||
    index.nameSet.has(normalized) ||
    index.slugSet.has(slugifyValue(normalized))
  );
}

export function isProductAllowedByCuratedJs(
  product: Pick<
    Product | ProductIndexItem,
    | "categorySlug"
    | "sourceCategory"
    | "category"
    | "tags"
    | "brand"
    | "manufacturer"
  > & { siteCategorySlug?: string; siteCategoryName?: string }
): boolean {
  const catIndex = getCuratedCategoriesIndex();
  if (catIndex) {
    const catCandidates = [
      product.categorySlug,
      product.sourceCategory,
      product.siteCategorySlug,
    ]
      .map(norm)
      .filter(Boolean);
    const catNames = [product.category, product.siteCategoryName]
      .map(norm)
      .filter(Boolean);
    const tagCandidates = (product.tags ?? []).map(norm).filter(Boolean);

    const catMatched =
      catCandidates.some((c) => catIndex.slugSet.has(c)) ||
      catNames.some(
        (n) => catIndex.nameSet.has(n) || catIndex.slugSet.has(slugifyValue(n))
      ) ||
      tagCandidates.some(
        (t) => catIndex.slugSet.has(t) || catIndex.nameSet.has(t)
      );

    if (!catMatched) return false;
  }

  const brandIndex = getCuratedBrandsIndex();
  if (brandIndex) {
    const brandValues = [product.brand, product.manufacturer]
      .map((v) => String(v ?? "").trim())
      .filter(Boolean);

    const brandMatched = brandValues.some((val) => {
      const lower = norm(val);
      const slug = slugifyValue(val);
      return brandIndex.nameSet.has(lower) || brandIndex.slugSet.has(slug);
    });

    if (!brandMatched) return false;
  }

  return true;
}
