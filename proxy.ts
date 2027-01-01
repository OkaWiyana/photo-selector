import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  deriveCookieToken,
  getAdminCookieName,
  verifyAdminSessionToken,
  verifySecretValue,
} from "@/lib/auth/admin-session";

const ADMIN_ROUTE_PREFIXES = ["/admin", "/dashboard", "/editor"];

function isProtectedAdminPath(pathname: string): boolean {
  if (pathname === "/admin/login") return false;
  return ADMIN_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function proxy(request: NextRequest) {
  const isMaintenanceMode = process.env.MAINTENANCE_MODE === "true";
  const { pathname, searchParams } = request.nextUrl;

  const bypassSecret = process.env.MAINTENANCE_SECRET;
  const bypassParam = searchParams.get("bypass");
  const bypassCookie = request.cookies.get("maintenance_bypass")?.value;

  const expectedBypassToken = bypassSecret
    ? await deriveCookieToken("maintenance_bypass", bypassSecret)
    : "";

  const isBypassParamValid =
    Boolean(bypassSecret && bypassParam) &&
    (await verifySecretValue(bypassParam!, bypassSecret!));
  const isBypassCookieValid =
    Boolean(expectedBypassToken && bypassCookie) &&
    (await verifySecretValue(bypassCookie!, expectedBypassToken));

  const isBypassed = isBypassParamValid || isBypassCookieValid;

  // If visitor provides ?bypass=YOUR_SECRET, set a derived cookie (never the raw secret) and reload clean URL
  if (isBypassParamValid && expectedBypassToken) {
    const cleanUrl = new URL(request.url);
    cleanUrl.searchParams.delete("bypass");
    const response = NextResponse.redirect(cleanUrl);
    response.cookies.set("maintenance_bypass", expectedBypassToken, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    return response;
  }

  // When Maintenance Mode is ENABLED and visitor is not bypassed
  if (isMaintenanceMode && !isBypassed) {
    // Allow cron endpoint through so database keep-alive still runs during maintenance
    if (pathname === "/api/cron/keep-alive") {
      return NextResponse.next();
    }
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        {
          error: "Service Unavailable",
          message: "System is currently undergoing maintenance. Please try again later.",
        },
        { status: 503 }
      );
    }
    if (pathname === "/maintenance") {
      return NextResponse.next();
    }
    return NextResponse.rewrite(new URL("/maintenance", request.url));
  }

  // If visitor visits /maintenance directly while site is live, send to homepage
  if (pathname === "/maintenance") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Enforce admin session on all private admin, dashboard, and editor routes
  if (isProtectedAdminPath(pathname)) {
    const sessionToken = request.cookies.get(getAdminCookieName())?.value;
    const authed = await verifyAdminSessionToken(sessionToken);

    if (!authed) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, icon.png, robots.txt
     * - static asset extensions
     */
    "/((?!_next/static|_next/image|favicon.ico|icon.png|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
