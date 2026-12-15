import { env } from "../config/env";
import { log } from "../utils/logger";

/**
 * Tells the public website which cached reads are stale after a successful CMS write.
 * Tag names must match frontend/src/lib/cms/server.ts. Only public content triggers this.
 *
 * Failures are logged and never thrown: the CMS write has already committed, and the public
 * site's time-based revalidation (60 to 300 seconds) is the fallback.
 */
const TAG_PATTERN = /^(blogs|projects|services|settings|seo|blog:[a-z0-9-]+|project:[a-z0-9-]+|seo:[a-z0-9-]+)$/;
const pending = new Set<Promise<void>>();

export function scheduleRevalidation(tags: string[]): void {
  if (!env.FRONTEND_REVALIDATE_URL || !env.REVALIDATE_SECRET) return; // not configured: time-based revalidation only
  const unique = [...new Set(tags)].filter((tag) => TAG_PATTERN.test(tag));
  if (unique.length === 0) return;

  const task: Promise<void> = sendRevalidation(unique)
    .catch((error: unknown) => {
      log("warn", "Cache invalidation failed; the public site will refresh on its time-based schedule", {
        tags: unique,
        message: error instanceof Error ? error.message : String(error),
      });
    })
    .finally(() => pending.delete(task));
  pending.add(task);
}

async function sendRevalidation(tags: string[]): Promise<void> {
  const res = await fetch(env.FRONTEND_REVALIDATE_URL!, {
    method: "POST",
    headers: { "content-type": "application/json", "x-revalidate-secret": env.REVALIDATE_SECRET! },
    body: JSON.stringify({ tags }),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Public site responded ${res.status}`);
}

/** Waits for queued invalidations. Used by tests; production never needs it. */
export async function flushRevalidations(): Promise<void> {
  await Promise.allSettled([...pending]);
}

/** Tags a taxonomy change affects. Service changes also move project counts and listings. */
export function tagsForTaxonomy(type: string): string[] {
  if (type === "project-category") return ["projects"];
  if (type === "service") return ["projects", "services"];
  return ["blogs"]; // blog-category and tag
}
