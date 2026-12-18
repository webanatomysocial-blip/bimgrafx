import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "bgx_session";

// Public content detail pages. Proxy checks them before any HTML is sent, because a streamed or prerendered shell
// is always 200: a notFound() inside the page would only add noindex (see docs, "Status codes").
const CONTENT_PATH = /^\/(insights|projects)\/([^/]+)$/;
const CONTENT_API: Record<string, string> = { insights: "blogs", projects: "projects" };
// Internal page that always calls notFound(), so the rewrite answers with a real 404 and the site's own not-found UI.
const MISSING_CONTENT = "/missing-content";
const CHECK_TIMEOUT_MS = 3000;
// Slugs the API confirmed as published recently. During an outage they still pass through, so the page cache can serve them.
// Per process and bounded; an entry is never used for a slug the API is answering about, only when it cannot answer.
const LAST_GOOD_MS = 60 * 60 * 1000;
const LAST_GOOD_MAX = 1000;
const lastGood = new Map<string, number>();

/**
 * Asks the API whether a public record exists (HEAD, no body, no cache). Only a definite 404 or an invalid slug is
 * "missing". A timeout, a 5xx or no answer is "unknown", so the page renders as usual and an outage is never a 404.
 */
async function publicContentStatus(kind: string, slug: string): Promise<"exists" | "missing" | "unknown"> {
  const backend = process.env.BACKEND_URL ?? "http://localhost:5000";
  try {
    const res = await fetch(`${backend}/api/${CONTENT_API[kind]}/${encodeURIComponent(slug)}`, {
      method: "HEAD",
      cache: "no-store",
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
    });
    if (res.status === 200) return "exists";
    // 400 and 422 are slug validation failures: such a slug cannot exist.
    if (res.status === 404 || res.status === 400 || res.status === 422) return "missing";
    return "unknown";
  } catch {
    return "unknown";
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
    const status = slug === null ? "missing" : await publicContentStatus(match[1], slug);
    if (status === "missing") return NextResponse.rewrite(new URL(MISSING_CONTENT, request.url));

    const key = `${match[1]}:${slug}`;
    if (status === "exists") {
      lastGood.delete(key);
      lastGood.set(key, Date.now());
      if (lastGood.size > LAST_GOOD_MAX) lastGood.delete(lastGood.keys().next().value as string);
      return NextResponse.next();
    }
    // The CMS cannot answer. A recently published slug may still be in the page cache, so it passes through. Anything else is a
    // temporary outage: 503 with Retry-After, never a 404 (the record may exist) and never a 200 error screen.
    if ((lastGood.get(key) ?? 0) > Date.now() - LAST_GOOD_MS) return NextResponse.next();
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
