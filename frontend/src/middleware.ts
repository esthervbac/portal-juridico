import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("pj_token")?.value;
  const { pathname } = request.nextUrl;

  const isProtected =
    pathname.startsWith("/cliente") || pathname.startsWith("/escritorio");

  if (isProtected && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/cliente/:path*", "/escritorio/:path*"],
};
