import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const isMaintenance = process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true";
  const { pathname } = req.nextUrl;

  if (
    isMaintenance &&
    !pathname.startsWith("/maintenance") &&
    !pathname.startsWith("/api/health") &&
    !pathname.startsWith("/status-pages") &&
    !pathname.startsWith("/_next") &&
    !pathname.startsWith("/images") &&
    !pathname.startsWith("/geo") &&
    pathname !== "/icon.svg" &&
    pathname !== "/favicon.ico"
  ) {
    const url = req.nextUrl.clone();
    url.pathname = "/maintenance";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
