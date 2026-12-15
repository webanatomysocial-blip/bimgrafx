// Site-wide SEO configuration, read on the server only.
// SITE_URL is the canonical origin (for example https://www.example.com). It must equal PUBLIC_SITE_URL on the API.
// SEO_INDEXING_ENABLED must be the string "true" before search engines may index the site. Staging leaves it unset.

const DEV_ORIGIN = "http://localhost:3000";

/** The canonical origin, or null when it is missing or invalid. Production never falls back to localhost. */
export function getSiteOrigin(): URL | null {
  const raw = process.env.SITE_URL ?? (process.env.NODE_ENV === "production" ? "" : DEV_ORIGIN);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const secure = url.protocol === "https:";
    if (!secure && (process.env.NODE_ENV === "production" || url.protocol !== "http:")) return null;
    return new URL(url.origin);
  } catch {
    return null;
  }
}

/** True only when a valid origin is configured and indexing has been switched on for it. */
export function isIndexingEnabled(): boolean {
  return process.env.SEO_INDEXING_ENABLED === "true" && getSiteOrigin() !== null;
}

/** Resolves a path or URL against the origin, or returns null when there is no origin. */
export function absoluteUrl(value: string, origin: URL | null): string | null {
  if (!origin) return null;
  try {
    return new URL(value, origin).toString();
  } catch {
    return null;
  }
}
