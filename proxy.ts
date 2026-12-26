import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function unauthorized() {
  return new NextResponse("Authentication required for SEO Details.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="WirePump SEO Details", charset="UTF-8"',
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

export function proxy(request: NextRequest) {
  const expectedUser = process.env.SEO_USER || "";
  const expectedPass = process.env.SEO_PASSWORD || "";

  // Fail closed if credentials are not configured
  if (!expectedUser || !expectedPass) {
    return new NextResponse("SEO credentials not configured on server.", {
      status: 503,
      headers: { "X-Robots-Tag": "noindex, nofollow, noarchive" },
    });
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Basic ")) {
    return unauthorized();
  }

  try {
    const base64Credentials = authHeader.slice(6).trim();
    const decoded = atob(base64Credentials);
    const separator = decoded.indexOf(":");
    if (separator === -1) return unauthorized();

    const user = decoded.slice(0, separator);
    const pass = decoded.slice(separator + 1);

    if (user !== expectedUser || pass !== expectedPass) {
      return unauthorized();
    }
  } catch {
    return unauthorized();
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

export const config = {
  matcher: ["/seo-details", "/seo-details/:path*"],
};
