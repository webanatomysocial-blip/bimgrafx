import { getBlog, getProject } from "@/lib/cms/cached";

// Same rule as the API's SLUG_PATTERN (backend/src/utils/slug.ts) and its 191-character limit. Invalid slugs cannot exist.
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Called only by src/proxy.ts before a content detail page renders. It reads through the same cached functions as the page,
// so the answer is what the page will get: 200 when the record is available (from cache or the API), 404 when it is missing,
// unpublished or invalid, 503 when the API cannot answer and nothing is cached. No body, never cached by the browser.
export async function GET(_request: Request, { params }: { params: Promise<{ kind: string; slug: string }> }) {
  const { kind, slug } = await params;
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  if (!SLUG_PATTERN.test(slug) || slug.length > 191 || (kind !== "insights" && kind !== "projects")) {
    return new Response(null, { status: 404, headers });
  }
  try {
    const envelope = kind === "insights" ? await getBlog(slug) : await getProject(slug);
    return new Response(null, { status: envelope ? 200 : 404, headers });
  } catch {
    // Production builds hide error classes, so an outage cannot be told apart from other failures here. The only work is the
    // cached read, so any failure is "temporarily unavailable" and the Proxy answers 503 for it.
    return new Response(null, { status: 503, headers: { ...headers, "Retry-After": "30" } });
  }
}
