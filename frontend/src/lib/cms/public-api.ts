import type { Pagination } from "@/lib/api/types";

// Server-side only: the public site reads the Express API directly, not through the /api rewrite.
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:5000";

export interface PublicEnvelope<T> {
  success: true;
  data: T;
  pagination?: Pagination;
}

export class PublicApiError extends Error {
  constructor(readonly status: number, path: string) {
    super(`CMS API responded ${status} for ${path}`);
  }
}

/**
 * Uncached read. Call it only from a "use cache" function (cached.ts), so Next caches the result under that
 * function's tags. Returns null for a 404 (unpublished, missing or future-dated content). Any other failure
 * throws, and Next never caches a thrown result, so an outage cannot stick in the cache.
 */
export async function fetchPublic<T>(path: string): Promise<PublicEnvelope<T> | null> {
  const res = await fetch(`${BACKEND_URL}/api${path}`, { headers: { accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw new PublicApiError(res.status, path);
  return (await res.json()) as PublicEnvelope<T>;
}

/**
 * Admin or authenticated preview read. Never cached: no "use cache" and cache: "no-store".
 * Forward only the caller's own session cookie; never share the result with other visitors.
 */
export async function fetchPreview<T>(path: string, cookie: string): Promise<PublicEnvelope<T> | null> {
  const res = await fetch(`${BACKEND_URL}/api${path}`, { cache: "no-store", headers: { accept: "application/json", cookie } });
  if (res.status === 404) return null;
  if (!res.ok) throw new PublicApiError(res.status, path);
  return (await res.json()) as PublicEnvelope<T>;
}

/** Builds a query string from defined values only, so the cache key is stable. */
export function toQuery(params: Record<string, string | number | boolean | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== "") search.set(key, String(value));
  const text = search.toString();
  return text ? `?${text}` : "";
}
