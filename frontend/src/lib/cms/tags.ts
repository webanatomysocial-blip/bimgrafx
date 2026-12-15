/**
 * Cache tags shared by the public read functions (cached.ts) and the revalidation route.
 * The backend only sends names matching TAG_PATTERN; keep it identical to
 * backend/src/services/revalidation.service.ts.
 */
export const TAG_PATTERN = /^(blogs|projects|services|settings|seo|blog:[a-z0-9-]+|project:[a-z0-9-]+|seo:[a-z0-9-]+)$/;

export const blogTag = (slug: string) => `blog:${slug}`;
export const projectTag = (slug: string) => `project:${slug}`;
export const seoTag = (pageKey: string) => `seo:${pageKey}`;
