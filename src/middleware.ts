import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import {
  ADMIN_SESSION_COOKIE_NAME,
  verifyAdminToken,
} from "@/lib/admin-auth";

function isApiSubdomain(hostHeader: string | null): boolean {
  if (!hostHeader) return false;
  const hostname = hostHeader.split(":")[0].toLowerCase().trim();
  return hostname.startsWith("api.");
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host");

  // Dedicated API Subdomain Routing (e.g. api.yourdomain.com)
  if (isApiSubdomain(host)) {
    if (pathname === "/" || pathname === "/health" || pathname === "/v1/health") {
      const url = request.nextUrl.clone();
      url.pathname = "/api/health";
      return NextResponse.rewrite(url);
    }

    if (pathname === "/v1/ingest/login" || pathname === "/ingest/login") {
      const url = request.nextUrl.clone();
      url.pathname = "/api/ingest/login";
      return NextResponse.rewrite(url);
    }

    if (pathname.startsWith("/api/")) {
      return NextResponse.next();
    }

    return NextResponse.json(
      {
        error: "Endpoint not found on Access Guards API.",
        availableEndpoints: [
          "POST /v1/ingest/login",
          "GET /v1/health",
        ],
      },
      { status: 404 }
    );
  }

  // Standalone Admin Portal Authentication (/admin and /admin/login)
  if (pathname.startsWith("/admin")) {
    const adminToken = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;
    const adminSession = adminToken ? await verifyAdminToken(adminToken) : null;

    if (pathname === "/admin/login") {
      if (adminSession) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      return NextResponse.next();
    }

    if (!adminSession) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  // Standard App & Dashboard Authentication Protection
  if (
    pathname.startsWith("/dashboard") ||
    pathname === "/login" ||
    pathname === "/signup"
  ) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = token ? await verifySessionToken(token) : null;

    if (pathname.startsWith("/dashboard") && !session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if ((pathname === "/login" || pathname === "/signup") && session) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|css|js)$).*)",
  ],
};
