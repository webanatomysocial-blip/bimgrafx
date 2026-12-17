import type { Pagination } from "@/lib/api/types";

// Server-side only: the public site reads the Express API directly, not through the /api rewrite.
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:5000";

export interface PublicEnvelope<T> {
  success: true;
  data: T;
  pagination?: Pagination;
}

/** Any non-404 answer that is not a usable success (auth, bad request, unexpected server response). Never a fallback. */
export class PublicApiError extends Error {
  constructor(readonly status: number, path: string) {
    super(`CMS API responded ${status} for ${path}`);
  }
}

/** The API could not be reached, or answered 5xx: a temporary outage. Callers may fall back, and Next never caches it. */
export class CmsUnavailableError extends Error {
  constructor(readonly path: string, readonly reason: string) {
    super(`CMS API unavailable for ${path} (${reason})`);
  }
}

/** A 2xx answer that is not the { success, data } envelope. Never a fallback: it is a bug or a mismatched API. */
export class CmsInvalidResponseError extends Error {
  constructor(path: string) {
    super(`CMS API returned an invalid response for ${path}`);
  }
}

// Node reports a refused or reset connection on the error's cause, sometimes inside cause.errors (IPv4 and IPv6 attempts).
function networkReason(error: unknown): string {
  const cause = (error as { cause?: { code?: unknown; errors?: { code?: unknown }[] } } | null)?.cause;
  const code = cause?.code ?? cause?.errors?.[0]?.code;
  return typeof code === "string" ? code : "no response";
}

function isEnvelope(body: unknown): body is PublicEnvelope<unknown> {
  return typeof body === "object" && body !== null && (body as { success?: unknown }).success === true && "data" in body;
}

async function request<T>(path: string, init: RequestInit): Promise<PublicEnvelope<T> | null> {
  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}/api${path}`, init);
  } catch (error) {
    // fetch rejects only when no HTTP answer arrived. The reason is the error code; the address is never logged.
    throw new CmsUnavailableError(path, networkReason(error));
  }
  if (res.status === 404) return null;
  if (res.status >= 500) throw new CmsUnavailableError(path, `HTTP ${res.status}`);
  if (!res.ok) throw new PublicApiError(res.status, path);
  const body: unknown = await res.json().catch(() => undefined);
  if (!isEnvelope(body)) throw new CmsInvalidResponseError(path);
  return body as PublicEnvelope<T>;
}

/**
 * Uncached read. Call it only from a "use cache" function (cached.ts), so Next caches the result under that
 * function's tags. Returns null for a 404 (unpublished, missing or future-dated content). Any failure throws,
 * and Next never caches a thrown result, so an outage cannot stick in the cache.
 */
export function fetchPublic<T>(path: string): Promise<PublicEnvelope<T> | null> {
  return request<T>(path, { headers: { accept: "application/json" } });
}

/**
 * Admin or authenticated preview read. Never cached: no "use cache" and cache: "no-store".
 * Forward only the caller's own session cookie; never share the result with other visitors.
 */
export function fetchPreview<T>(path: string, cookie: string): Promise<PublicEnvelope<T> | null> {
  return request<T>(path, { cache: "no-store", headers: { accept: "application/json", cookie } });
}

/** Builds a query string from defined values only, so the cache key is stable. */
export function toQuery(params: Record<string, string | number | boolean | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== "") search.set(key, String(value));
  const text = search.toString();
  return text ? `?${text}` : "";
}
