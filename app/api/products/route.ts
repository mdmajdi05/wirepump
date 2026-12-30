import { NextRequest, NextResponse } from "next/server";
import { queryProductsAsync } from "@/lib/catalog-service";

function clampInt(value: string | null, fallback: number, min: number, max: number): number {
  const parsed = Number.parseInt(value || "", 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().slice(0, 120);
  const category = (searchParams.get("category") || "").trim().slice(0, 100);
  const brand = (searchParams.get("brand") || "").trim().slice(0, 100);
  const page = clampInt(searchParams.get("page"), 1, 1, 1_000_000);
  const pageSize = clampInt(searchParams.get("pageSize"), 12, 1, 48);
  const includeFacets = searchParams.get("includeFacets") !== "0";
  const curatedOnly = searchParams.get("curated") === "1";

  const { data, source } = await queryProductsAsync({
    q,
    category,
    brand,
    page,
    pageSize,
    includeFacets,
    curatedOnly,
  });

  return NextResponse.json(data, {
    headers: {
      "Cache-Control":
        source === "api"
          ? "public, s-maxage=60, stale-while-revalidate=300"
          : "public, s-maxage=300, stale-while-revalidate=600",
      "X-Catalog-Source": source,
    },
  });
}
