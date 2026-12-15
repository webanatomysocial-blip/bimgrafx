import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "../config/database";
import { env } from "../config/env";
import {
  findStaticPage,
  getStaticPages,
  reloadStaticPages,
  type StaticPageDefinition,
  type StaticPageSyncSummary,
} from "../config/static-pages";
import type { AuthContext } from "../models";
import { ApiError } from "../utils/http";
import type { UpdateSeoPageInput } from "../validators/seo.validator";
import { logActivity } from "./activity.service";
import { assertImageIds, imageColumns, mapImage } from "./media.service";
import {
  EMPTY_OVERRIDE,
  isEmptyOverride,
  resolvePageSeo,
  type PageSeoOverride,
  type ResolvedPageSeo,
  type SeoGlobals,
  type SeoImage,
} from "./page-seo.resolve";
import { scheduleRevalidation } from "./revalidation.service";
import { getPublicSettings } from "./settings.service";

/**
 * SEO overrides for the static pages. The pages themselves are coded in Next.js; this module only stores
 * the metadata an editor can change. Blog and project SEO lives on those records, not here.
 */

interface StoredPageSeo {
  version: number;
  updatedAt: string | null;
  override: PageSeoOverride;
}

const NOT_FOUND = "Page not found";
const CHANGED_ELSEWHERE = "These SEO settings were changed in another session. Reload them before saving again.";

function requirePage(pageKey: string): StaticPageDefinition {
  const page = findStaticPage(pageKey);
  if (!page) throw new ApiError(404, NOT_FOUND);
  return page;
}

/** Canonical URLs are only accepted when the production origin is configured, and must stay on that origin. */
function assertCanonicalAllowed(url: string) {
  if (!env.PUBLIC_SITE_URL) {
    throw new ApiError(422, "Validation failed", [
      { field: "canonicalUrl", message: "Canonical overrides need PUBLIC_SITE_URL to be set on the server" },
    ]);
  }
  const siteOrigin = new URL(env.PUBLIC_SITE_URL).origin;
  if (new URL(url).origin !== siteOrigin) {
    throw new ApiError(422, "Validation failed", [{ field: "canonicalUrl", message: "A canonical URL must point to the production site" }]);
  }
}

function mapRow(row: RowDataPacket): StoredPageSeo {
  const override: PageSeoOverride = {
    metaTitle: row.meta_title ?? null,
    metaDescription: row.meta_description ?? null,
    canonicalUrl: row.canonical_url ?? null,
    robotsIndex: row.robots_index === null ? null : Boolean(row.robots_index),
    robotsFollow: row.robots_follow === null ? null : Boolean(row.robots_follow),
    ogTitle: row.og_title ?? null,
    ogDescription: row.og_description ?? null,
    ogImage: mapImage(row, "og_"),
    twitterTitle: row.twitter_title ?? null,
    twitterDescription: row.twitter_description ?? null,
    twitterImage: mapImage(row, "tw_"),
    twitterCardType: row.twitter_card_type ?? null,
  };
  return {
    version: Number(row.version),
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
    override,
  };
}

const SELECT_OVERRIDES = `
  SELECT ps.*, ${imageColumns("og", "og_")}, ${imageColumns("tw", "tw_")}
  FROM page_seo ps
  LEFT JOIN media og ON og.id = ps.og_image_id
  LEFT JOIN media tw ON tw.id = ps.twitter_image_id`;

async function readOne(pageKey: string): Promise<StoredPageSeo | null> {
  const [rows] = await db.query<RowDataPacket[]>(`${SELECT_OVERRIDES} WHERE ps.page_key = ? LIMIT 1`, [pageKey]);
  return rows[0] ? mapRow(rows[0]) : null;
}

async function readAll(): Promise<Map<string, StoredPageSeo>> {
  const [rows] = await db.query<RowDataPacket[]>(SELECT_OVERRIDES);
  return new Map(rows.map((row) => [String(row.page_key), mapRow(row)]));
}

async function loadGlobals(): Promise<SeoGlobals> {
  const s = await getPublicSettings();
  return {
    siteName: s.siteName,
    defaultSeoTitle: s.defaultSeoTitle,
    defaultSeoDescription: s.defaultSeoDescription,
    defaultSocialImage: s.defaultSocialImage,
  };
}

function resolveFor(page: StaticPageDefinition, stored: StoredPageSeo | undefined, globals: SeoGlobals): ResolvedPageSeo {
  return resolvePageSeo(page, stored?.override ?? EMPTY_OVERRIDE, globals);
}

// ---------- Admin ----------

export async function listAdminPages() {
  const [globals, stored] = await Promise.all([loadGlobals(), readAll()]);
  return getStaticPages().map((page) => {
    const row = stored.get(page.key);
    const effective = resolveFor(page, row, globals);
    return {
      pageKey: page.key,
      name: page.name,
      path: page.path,
      status: page.status,
      seoIntegrated: page.seoIntegrated,
      title: effective.title,
      robotsIndex: effective.robots.index,
      hasOverrides: row ? !isEmptyOverride(row.override) : false,
      version: row?.version ?? 0,
      updatedAt: row?.updatedAt ?? null,
    };
  });
}

export async function getAdminPage(pageKey: string) {
  const page = requirePage(pageKey);
  const [globals, stored] = await Promise.all([loadGlobals(), readOne(page.key)]);
  return {
    pageKey: page.key,
    name: page.name,
    path: page.path,
    status: page.status,
    seoIntegrated: page.seoIntegrated,
    version: stored?.version ?? 0,
    updatedAt: stored?.updatedAt ?? null,
    hasOverrides: stored ? !isEmptyOverride(stored.override) : false,
    defaults: page.defaults,
    globals: {
      siteName: globals.siteName,
      defaultSeoTitle: globals.defaultSeoTitle,
      defaultSeoDescription: globals.defaultSeoDescription,
      defaultSocialImage: globals.defaultSocialImage,
    },
    overrides: stored?.override ?? EMPTY_OVERRIDE,
    effective: resolveFor(page, stored ?? undefined, globals),
  };
}

const OVERRIDE_COLUMNS = [
  "meta_title",
  "meta_description",
  "canonical_url",
  "robots_index",
  "robots_follow",
  "og_title",
  "og_description",
  "og_image_id",
  "twitter_title",
  "twitter_description",
  "twitter_image_id",
  "twitter_card_type",
] as const;

function columnValues(o: PageSeoOverride): (string | number | null)[] {
  return [
    o.metaTitle,
    o.metaDescription,
    o.canonicalUrl,
    o.robotsIndex === null ? null : o.robotsIndex ? 1 : 0,
    o.robotsFollow === null ? null : o.robotsFollow ? 1 : 0,
    o.ogTitle,
    o.ogDescription,
    o.ogImage?.id ?? null,
    o.twitterTitle,
    o.twitterDescription,
    o.twitterImage?.id ?? null,
    o.twitterCardType,
  ];
}

/** Maps the API input onto the stored override. Fields not sent keep their current value. */
type SeoFieldsInput = Omit<UpdateSeoPageInput, "expectedVersion">;

function mergeInput(current: PageSeoOverride, input: SeoFieldsInput): PageSeoOverride {
  const pick = <K extends keyof PageSeoOverride>(key: K, value: PageSeoOverride[K] | undefined) =>
    value === undefined ? current[key] : value;
  return {
    metaTitle: pick("metaTitle", input.metaTitle as string | null | undefined),
    metaDescription: pick("metaDescription", input.metaDescription as string | null | undefined),
    canonicalUrl: pick("canonicalUrl", input.canonicalUrl as string | null | undefined),
    robotsIndex: pick("robotsIndex", input.robotsIndex),
    robotsFollow: pick("robotsFollow", input.robotsFollow),
    ogTitle: pick("ogTitle", input.ogTitle as string | null | undefined),
    ogDescription: pick("ogDescription", input.ogDescription as string | null | undefined),
    ogImage: input.ogImageId === undefined ? current.ogImage : input.ogImageId === null ? null : ({ id: input.ogImageId } as SeoImage),
    twitterTitle: pick("twitterTitle", input.twitterTitle as string | null | undefined),
    twitterDescription: pick("twitterDescription", input.twitterDescription as string | null | undefined),
    twitterImage:
      input.twitterImageId === undefined ? current.twitterImage : input.twitterImageId === null ? null : ({ id: input.twitterImageId } as SeoImage),
    twitterCardType: pick("twitterCardType", input.twitterCardType),
  };
}

export async function updateAdminPage(pageKey: string, input: UpdateSeoPageInput, auth: AuthContext, ip: string | null) {
  const page = requirePage(pageKey);
  const { expectedVersion, ...changes } = input;

  if (changes.canonicalUrl) assertCanonicalAllowed(changes.canonicalUrl);
  await assertImageIds([changes.ogImageId, changes.twitterImageId].filter((v): v is number => typeof v === "number"));

  const current = await readOne(page.key);
  const currentVersion = current?.version ?? 0;
  if (expectedVersion !== currentVersion) throw new ApiError(409, CHANGED_ELSEWHERE);

  const next = mergeInput(current?.override ?? EMPTY_OVERRIDE, changes);
  const values = columnValues(next);

  if (!current) {
    try {
      await db.query(
        `INSERT INTO page_seo (page_key, ${OVERRIDE_COLUMNS.join(", ")}, version, updated_by)
         VALUES (?, ${OVERRIDE_COLUMNS.map(() => "?").join(", ")}, 1, ?)`,
        [page.key, ...values, auth.user.id],
      );
    } catch (error) {
      // Two first saves at once: the unique page_key makes one of them fail.
      if ((error as { code?: string }).code === "ER_DUP_ENTRY") throw new ApiError(409, CHANGED_ELSEWHERE);
      throw error;
    }
  } else {
    const [result] = await db.query<ResultSetHeader>(
      `UPDATE page_seo SET ${OVERRIDE_COLUMNS.map((c) => `${c} = ?`).join(", ")}, version = version + 1, updated_by = ?
       WHERE page_key = ? AND version = ?`,
      [...values, auth.user.id, page.key, expectedVersion],
    );
    if (result.affectedRows === 0) throw new ApiError(409, CHANGED_ELSEWHERE);
  }

  // Log the field names that were sent, never the values.
  const sent = Object.keys(changes).filter((k) => (changes as Record<string, unknown>)[k] !== undefined);
  scheduleRevalidation(["seo", `seo:${page.key}`]);
  await logActivity({
    userId: auth.user.id,
    action: "seo.updated",
    entityType: "page_seo",
    entityId: page.key,
    summary: `SEO updated: ${sent.join(", ") || "no fields"}`,
    ipAddress: ip,
  });
  return getAdminPage(page.key);
}

/** Deletes the override row, so the page falls back to its defaults. The page itself is not affected. */
export async function resetAdminPage(pageKey: string, expectedVersion: number, auth: AuthContext, ip: string | null) {
  const page = requirePage(pageKey);
  const current = await readOne(page.key);
  if (!current) return getAdminPage(page.key); // already at defaults

  if (expectedVersion !== current.version) throw new ApiError(409, CHANGED_ELSEWHERE);
  const [result] = await db.query<ResultSetHeader>(
    "DELETE FROM page_seo WHERE page_key = ? AND version = ?",
    [page.key, expectedVersion],
  );
  if (result.affectedRows === 0) throw new ApiError(409, CHANGED_ELSEWHERE);

  scheduleRevalidation(["seo", `seo:${page.key}`]);
  await logActivity({
    userId: auth.user.id,
    action: "seo.reset",
    entityType: "page_seo",
    entityId: page.key,
    summary: "SEO reset to defaults",
    ipAddress: ip,
  });
  return getAdminPage(page.key);
}

/**
 * Re-reads the page manifest (written from the frontend routes by `npm run seo:sync-pages`). Saved overrides are
 * keyed by page key and are never touched here. Pages that disappear from the manifest become "retired" in it.
 */
export async function syncAdminPages(auth: AuthContext, ip: string | null): Promise<{ summary: StaticPageSyncSummary; pages: Awaited<ReturnType<typeof listAdminPages>> }> {
  const summary = reloadStaticPages();
  scheduleRevalidation(["seo"]);
  await logActivity({
    userId: auth.user.id,
    action: "seo.pages_synced",
    entityType: "page_seo",
    summary: `Static pages synced: ${summary.total} total, ${summary.active} active, ${summary.planned} planned, ${summary.retired} retired`,
    ipAddress: ip,
  });
  return { summary, pages: await listAdminPages() };
}

// ---------- Public ----------

/** Public metadata for one active page. Planned and retired pages are not served. */
export async function getPublicPage(pageKey: string) {
  const page = requirePage(pageKey);
  if (page.status !== "active") throw new ApiError(404, NOT_FOUND);
  const [globals, stored] = await Promise.all([loadGlobals(), readOne(page.key)]);
  const resolved = resolveFor(page, stored ?? undefined, globals);
  return {
    pageKey: page.key,
    path: page.path,
    title: resolved.title,
    description: resolved.description,
    canonicalUrl: resolved.canonicalUrl,
    robots: resolved.robots,
    openGraph: resolved.openGraph,
    twitter: resolved.twitter,
    updatedAt: stored?.updatedAt ?? null,
  };
}

/** Active pages with their sitemap eligibility, for the Next.js sitemap. */
export async function listPublicPages() {
  const [globals, stored] = await Promise.all([loadGlobals(), readAll()]);
  return getStaticPages().filter((page) => page.status === "active").map((page) => {
    const row = stored.get(page.key);
    const resolved = resolveFor(page, row, globals);
    return {
      pageKey: page.key,
      path: page.path,
      // A page with a canonical override is a copy of another URL, so it is not listed.
      sitemapEligible: resolved.robots.index && !resolved.canonicalUrl,
      updatedAt: row?.updatedAt ?? null,
    };
  });
}
