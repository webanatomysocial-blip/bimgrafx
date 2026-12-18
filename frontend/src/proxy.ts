import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "bgx_session";

// Public content detail pages. Proxy checks them before any HTML is sent, because a streamed or prerendered shell
// is always 200: a notFound() inside the page would only add noindex (see docs, "Status codes").
const CONTENT_PATH = /^\/(insights|projects)\/([^/]+)$/;
// Internal page that always calls notFound(), so the rewrite answers with a real 404 and the site's own not-found UI.
const MISSING_CONTENT = "/missing-content";
const CHECK_TIMEOUT_MS = 5000;

/**
 * Asks the status route (app/content-status), which reads through the same cached function as the page. Its answer is
 * what the page will get: "exists" (200), "missing" (404) or "unavailable" (503: the API is down and nothing is cached).
 * A route that cannot be reached at all is "unavailable" too, never "missing".
 */
async function publicContentStatus(request: NextRequest, kind: string, slug: string): Promise<"exists" | "missing" | "unavailable"> {
  try {
    const res = await fetch(new URL(`/content-status/${kind}/${encodeURIComponent(slug)}`, request.url), {
      cache: "no-store",
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
    });
    if (res.status === 200) return "exists";
    if (res.status === 404) return "missing";
    return "unavailable";
  } catch {
    return "unavailable";
  }
}

/**
 * Admin: session guard. Its only job is to redirect to login; the backend validates the session on every API call,
 * so an expired or revoked cookie is caught there and the client sends the user to login with ?reason=expired.
 */
function adminGuard(request: NextRequest) {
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

export async function proxy(request: NextRequest) {
  const match = CONTENT_PATH.exec(request.nextUrl.pathname);
  if (match) {
    // A slug that is not valid percent-encoding cannot exist, so it is missing, not an error.
    let slug: string | null = null;
    try {
      slug = decodeURIComponent(match[2]);
    } catch {
      slug = null;
    }
    const status = slug === null ? "missing" : await publicContentStatus(request, match[1], slug);
    if (status === "missing") return NextResponse.rewrite(new URL(MISSING_CONTENT, request.url));
    if (status === "exists") return NextResponse.next();
    // The API is down and the page cache has nothing for this slug: 503, never a 404 (the record may exist) and never a 200 error screen.
    return new NextResponse("Content is temporarily unavailable.", {
      status: 503,
      headers: { "Retry-After": "30", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
    });
  }
  return adminGuard(request);
}

export const config = {
  matcher: ["/admin/:path*", "/insights/:slug", "/projects/:slug"],
};
