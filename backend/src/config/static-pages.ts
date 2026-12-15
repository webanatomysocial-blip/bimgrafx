import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

/**
 * Public page registry. The source is the manifest that the frontend generates from its own routes
 * (frontend/src/generated/public-pages.json, written by `npm run seo:sync-pages` in frontend/).
 * Nothing here is typed by hand: to add a page, add it in Next.js and sync the manifest.
 *
 * - key is stable and is the database identifier (page_seo.page_key). Never rename a key once saved.
 * - status: "active" (a route exists), "planned" (listed, not built), "retired" (the route was removed; overrides kept).
 * - seoIntegrated: the page calls the shared metadata helper. Active pages without it are flagged in the admin.
 * - Defaults are code defaults. An empty override falls back to these, then to the global SEO settings.
 * - Dynamic detail pages (blogs, portfolio projects) use their own SEO fields. They are not in the manifest.
 */
export type StaticPageStatus = "active" | "planned" | "retired";

export interface StaticPageDefinition {
  key: string;
  name: string;
  path: string;
  status: StaticPageStatus;
  seoIntegrated: boolean;
  defaults: {
    title: string;
    description: string | null;
    indexable: boolean;
    follow: boolean;
  };
}

export interface StaticPageSyncSummary {
  total: number;
  active: number;
  planned: number;
  retired: number;
  added: string[];
  removed: string[];
}

const pageSchema = z.object({
  key: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  path: z.string().regex(/^\/[a-z0-9/-]*$/),
  status: z.enum(["active", "planned", "retired"]),
  seoIntegrated: z.boolean(),
  defaults: z.object({
    title: z.string().min(1),
    description: z.string().nullable(),
    indexable: z.boolean(),
    follow: z.boolean(),
  }),
});

const manifestSchema = z.object({
  generatedAt: z.string(),
  pages: z.array(pageSchema),
});

/** The manifest is written next to the frontend source, so it is found from both src/ and dist/. */
export const PUBLIC_PAGES_MANIFEST = resolve(__dirname, "../../../frontend/src/generated/public-pages.json");

export function readPublicPagesManifest(file: string = PUBLIC_PAGES_MANIFEST): StaticPageDefinition[] {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    throw new Error(`Public page manifest is missing or unreadable at ${file}. Run "npm run seo:sync-pages" in frontend/.`);
  }
  const parsed = manifestSchema.safeParse(raw);
  if (!parsed.success) throw new Error("Public page manifest is invalid. Run \"npm run seo:sync-pages\" in frontend/.");

  const keys = new Set<string>();
  const paths = new Set<string>();
  for (const page of parsed.data.pages) {
    if (keys.has(page.key) || paths.has(page.path)) throw new Error(`Public page manifest has a duplicate: ${page.key} ${page.path}`);
    keys.add(page.key);
    paths.add(page.path);
  }
  return parsed.data.pages;
}

let registry: readonly StaticPageDefinition[] = readPublicPagesManifest();

export function getStaticPages(): readonly StaticPageDefinition[] {
  return registry;
}

export function findStaticPage(key: string): StaticPageDefinition | undefined {
  return registry.find((page) => page.key === key);
}

export function isRegisteredPageKey(key: string): boolean {
  return findStaticPage(key) !== undefined;
}

/** Re-reads the manifest from disk and reports what changed. Used by the admin Sync Pages action. */
export function reloadStaticPages(file: string = PUBLIC_PAGES_MANIFEST): StaticPageSyncSummary {
  const previous = new Set(registry.map((page) => page.key));
  const next = readPublicPagesManifest(file);
  const nextKeys = new Set(next.map((page) => page.key));
  registry = next;
  return {
    total: next.length,
    active: next.filter((page) => page.status === "active").length,
    planned: next.filter((page) => page.status === "planned").length,
    retired: next.filter((page) => page.status === "retired").length,
    added: next.filter((page) => !previous.has(page.key)).map((page) => page.key),
    removed: [...previous].filter((key) => !nextKeys.has(key)),
  };
}
