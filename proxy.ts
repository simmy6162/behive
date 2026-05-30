import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = process.env.JWT_SECRET || "super_secret_beehive_key_change_me_in_production";
const secretKey = new TextEncoder().encode(JWT_SECRET);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Paths requiring authentication
  const isPortalRoute = pathname.startsWith("/portal");
  const isDashboardRoute = pathname.startsWith("/portal/dashboard");
  const isAdminRoute = pathname.startsWith("/admin");
  const isScannerRoute = pathname.startsWith("/portal/scanner");

  const token = request.cookies.get("auth-token")?.value;

  let session: any = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, secretKey);
      session = payload;
    } catch (e) {
      // Invalid or expired token
    }
  }

  // Admin routes: require admin role
  if (isAdminRoute) {
    if (!session) {
      const loginUrl = new URL("/portal/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== "admin") {
      // Unauthorized, redirect to main portal dashboard
      return NextResponse.redirect(new URL("/portal/dashboard", request.url));
    }
  }

  // Scanner route: requires committee or admin role
  if (isScannerRoute) {
    if (!session) {
      return NextResponse.redirect(new URL("/portal/login", request.url));
    }
    if (session.role !== "committee" && session.role !== "admin") {
      return NextResponse.redirect(new URL("/portal/dashboard", request.url));
    }
  }

  // General Portal Dashboard: requires at least member, committee, or admin role
  if (isDashboardRoute) {
    if (!session) {
      const loginUrl = new URL("/portal/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Auth pages (login/register): if already logged in, redirect to dashboard
  if (token && session && (pathname === "/portal/login" || pathname === "/portal/register")) {
    return NextResponse.redirect(new URL("/portal/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/portal/dashboard/:path*",
    "/portal/scanner/:path*",
    "/portal/login",
    "/portal/register",
  ],
};
