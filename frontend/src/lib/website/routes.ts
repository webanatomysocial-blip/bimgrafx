import publicPages from "@/generated/public-pages.json";

// Source: the page manifest generated from the routes (npm run seo:sync-pages). A route is live only when a page exists.
const livePaths = new Set(publicPages.pages.filter((page) => page.status === "active").map((page) => page.path));

// Pages that exist as shells but are not approved. They are noindex and never listed in the sitemap.
// Remove a path here only when its design is approved and its SEO setting is checked.
export const UNDER_DEVELOPMENT_PATHS = new Set(["/about", "/contact", "/events", "/insights", "/project-delivery", "/projects", "/services"]);

export const UNDER_DEVELOPMENT_ROBOTS = { index: false, follow: false } as const;

/** True for an internal path that has no page yet. External, mail, phone and hash-only values are never unbuilt. */
export function isUnbuiltRoute(href: string): boolean {
  if (!href.startsWith("/")) return false;
  return !livePaths.has(href.split(/[?#]/)[0]);
}

/** Null for a planned route, so the navigation shows plain text and no link leads to a 404. */
export function liveHref(path: string): string | null {
  return isUnbuiltRoute(path) ? null : path;
}

/** aria-current for the page the visitor is on. Nested routes count as their parent. */
export function isCurrentRoute(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
