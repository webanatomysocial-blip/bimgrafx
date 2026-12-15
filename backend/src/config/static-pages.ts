/**
 * Registry of the static public pages (built in Next.js). Adding a page here makes its SEO settings
 * available in the admin. It does NOT create a route: the page component must exist in frontend/src/app.
 *
 * Rules:
 * - key is stable and is the database identifier (page_seo.page_key). Never rename a key once saved.
 * - path must be an approved route (frontend/src/content/website/navigation.ts). No invented slugs.
 * - status "planned" pages can be edited in the admin but are never served publicly or listed in the sitemap.
 * - Defaults are code defaults. An empty override falls back to these, then to the global SEO settings.
 * - Dynamic detail pages (blogs, portfolio projects) use their own SEO fields. They are not registered here.
 */
export type StaticPageStatus = "implemented" | "planned";

export interface StaticPageDefinition {
  key: string;
  name: string;
  path: string;
  status: StaticPageStatus;
  defaults: {
    title: string;
    description: string | null;
    indexable: boolean;
    follow: boolean;
  };
}

export const HOMEPAGE_DESCRIPTION =
  "Delivering BIM, digital engineering, and visualization solutions across the entire building lifecycle.";

export const STATIC_PAGES: readonly StaticPageDefinition[] = [
  {
    key: "home",
    name: "Homepage",
    path: "/",
    status: "implemented",
    defaults: { title: "Bimgrafx", description: HOMEPAGE_DESCRIPTION, indexable: true, follow: true },
  },
  {
    key: "about",
    name: "About us",
    path: "/about",
    status: "planned",
    defaults: { title: "About us", description: null, indexable: true, follow: true },
  },
  {
    key: "services",
    name: "Services",
    path: "/what-we-offer",
    status: "planned",
    defaults: { title: "Services", description: null, indexable: true, follow: true },
  },
  {
    key: "portfolio",
    name: "Portfolio",
    path: "/portfolio",
    status: "planned",
    defaults: { title: "Portfolio", description: null, indexable: true, follow: true },
  },
  {
    key: "blog",
    name: "Blog",
    path: "/blog",
    status: "planned",
    defaults: { title: "Blog", description: null, indexable: true, follow: true },
  },
  {
    key: "contact",
    name: "Contact us",
    path: "/contact",
    status: "planned",
    defaults: { title: "Contact us", description: null, indexable: true, follow: true },
  },
];

export function findStaticPage(key: string): StaticPageDefinition | undefined {
  return STATIC_PAGES.find((page) => page.key === key);
}

export function isRegisteredPageKey(key: string): boolean {
  return findStaticPage(key) !== undefined;
}
