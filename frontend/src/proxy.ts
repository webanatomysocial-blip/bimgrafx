import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "bgx_session";

/**
 * First-line redirect only: it checks that a session cookie exists. The backend validates the
 * session on every API call, so an expired or revoked cookie is caught there and the client
 * sends the user to login with ?reason=expired (which this guard does not bounce back).
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (pathname === "/admin/login") {
    if (hasSession && searchParams.get("reason") !== "expired") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  if (!hasSession) {
    const login = new URL("/admin/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
