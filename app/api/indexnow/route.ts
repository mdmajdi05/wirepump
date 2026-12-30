import { NextRequest, NextResponse } from "next/server";
import { SITE_CONFIG } from "@/lib/site-config";

/**
 * IndexNow submission endpoint (POST /api/indexnow).
 *
 * Set INDEXNOW_KEY in your environment AND host the matching
 * public/<INDEXNOW_KEY>.txt file containing the exact key string.
 * Protect this route with a shared secret (INDEXNOW_ADMIN_SECRET) or
 * call it only from your CI/deploy pipeline.
 *
 * Protocol docs: https://www.indexnow.org/documentation
 */
export async function POST(request: NextRequest) {
  const indexNowKey = (process.env.INDEXNOW_KEY || "").trim();
  const adminSecret = (process.env.INDEXNOW_ADMIN_SECRET || "").trim();

  if (!indexNowKey) {
    return NextResponse.json(
      { error: "INDEXNOW_KEY is not configured on this server." },
      { status: 503 }
    );
  }

  if (adminSecret) {
    const auth = request.headers.get("authorization") || "";
    if (auth !== `Bearer ${adminSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "INDEXNOW_ADMIN_SECRET must be set in production." },
      { status: 503 }
    );
  }

  let body: { urls?: string[] };
  try {
    body = (await request.json()) as { urls?: string[] };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const host = new URL(SITE_CONFIG.url).host;
  const urls = Array.isArray(body?.urls)
    ? body.urls.filter(
        (u) => typeof u === "string" && u.startsWith(`https://${host}`)
      )
    : [];

  if (urls.length === 0) {
    return NextResponse.json(
      { error: `Provide at least one https://${host} URL in "urls".` },
      { status: 400 }
    );
  }

  const payload = {
    host,
    key: indexNowKey,
    keyLocation: `${SITE_CONFIG.url}/${indexNowKey}.txt`,
    urlList: urls.slice(0, 10_000),
  };

  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });

    return NextResponse.json(
      {
        submitted: payload.urlList.length,
        indexNowStatus: res.status,
      },
      { status: res.ok ? 200 : 502 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: "IndexNow submission failed.",
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 502 }
    );
  }
}
