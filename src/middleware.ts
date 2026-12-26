import { NextResponse, type NextRequest } from "next/server";

const STATE_CHANGING_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // CSRF Origin / Sec-Fetch-Site guard untuk seluruh endpoint mutasi /api/* (kecuali callback OAuth NextAuth)
  if (
    pathname.startsWith("/api/") &&
    !pathname.startsWith("/api/auth/") &&
    STATE_CHANGING_METHODS.has(req.method)
  ) {
    const secFetchSite = req.headers.get("sec-fetch-site");
    if (secFetchSite === "cross-site") {
      return NextResponse.json(
        { error: "Permintaan lintas situs (CSRF) ditolak." },
        { status: 403 }
      );
    }
    const originHeader = req.headers.get("origin");
    if (originHeader) {
      const allowedOrigins = new Set<string>([req.nextUrl.origin]);
      const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
      if (configuredAppUrl) {
        try {
          allowedOrigins.add(new URL(configuredAppUrl).origin);
        } catch {
          // ignore invalid env
        }
      }
      if (!allowedOrigins.has(originHeader)) {
        return NextResponse.json(
          { error: "Origin permintaan tidak diizinkan." },
          { status: 403 }
        );
      }
    }
  }

  const isMaintenance = process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true";

  if (
    isMaintenance &&
    !pathname.startsWith("/maintenance") &&
    !pathname.startsWith("/api/health") &&
    !pathname.startsWith("/status-pages") &&
    !pathname.startsWith("/_next") &&
    !pathname.startsWith("/images") &&
    !pathname.startsWith("/geo") &&
    pathname !== "/favicon.ico" &&
    pathname !== "/robots.txt" &&
    pathname !== "/sitemap.xml"
  ) {
    const url = req.nextUrl.clone();
    url.pathname = "/maintenance";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
