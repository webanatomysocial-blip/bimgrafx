import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { TAG_PATTERN } from "@/lib/cms/tags";

// Called only by the Express backend after a successful CMS write. CMS_REVALIDATE_SECRET must equal the
// backend's REVALIDATE_SECRET. The secret is read on the server and never logged or returned.
const bodySchema = z.object({
  tags: z.array(z.string().regex(TAG_PATTERN)).min(1).max(50),
});

function secretMatches(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const expected = process.env.CMS_REVALIDATE_SECRET;
  if (!expected || expected.length < 32) {
    return NextResponse.json({ success: false, message: "Revalidation is not configured" }, { status: 503 });
  }
  if (!secretMatches(request.headers.get("x-revalidate-secret") ?? "", expected)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const errors = parsed.error.issues.map((issue) => ({ field: issue.path.join(".") || "body", message: issue.message }));
    return NextResponse.json({ success: false, message: "Validation failed", errors }, { status: 422 });
  }
  // Blocking refresh on the next request: a write must be visible right away, not after a stale window.
  for (const tag of parsed.data.tags) revalidateTag(tag, { expire: 0 });
  return NextResponse.json({ success: true, revalidated: parsed.data.tags });
}
