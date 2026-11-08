import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { isGoogleAuthEnabled } from "@/lib/google-auth";
import { SESSION_COOKIE } from "@/lib/session-cookie";

const withClerk = clerkMiddleware();

/**
 * A fast redirect for visitors with no session cookie. It only improves the
 * experience: real authorization happens on the server, in every page and action.
 */
export function proxy(request: NextRequest, event: NextFetchEvent) {
  if (request.nextUrl.pathname.startsWith("/auth/")) {
    return isGoogleAuthEnabled ? withClerk(request, event) : NextResponse.next();
  }

  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/reports/:path*", "/dashboard/:path*", "/admin/:path*", "/auth/:path*"],
};
