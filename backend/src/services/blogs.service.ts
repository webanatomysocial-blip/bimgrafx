import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { PoolConnection } from "mysql2/promise";
import { db, withTransaction } from "../config/database";
import type { AuthContext, TaxonomyRef } from "../models";
import type { BlogListQuery, CreateBlogInput, PublicBlogListQuery, UpdateBlogInput } from "../validators/blogs.validator";
import { assertExists } from "../utils/relations";
import { ApiError } from "../utils/http";
import { requireBulkRemovalConfirmation, requireUnpublishConfirmation } from "../utils/publishing";
import { scheduleRevalidation } from "./revalidation.service";
import { makePagination, offsetFor } from "../utils/pagination";
import { assertSlugAvailable, slugify, uniqueSlug } from "../utils/slug";
import { sanitizeRichText } from "../utils/sanitize";
import { readingTimeMinutes } from "../utils/text";
import { nowUtc } from "../utils/time";
import { logActivity } from "./activity.service";
import { imageColumns, mapImage, assertImageIds } from "./media.service";

/** The public rule: published, not archived, and its publish time has arrived (UTC). */
export const PUBLIC_BLOG_CONDITION = "b.status = 'published' AND b.published_at IS NOT NULL AND b.published_at <= UTC_TIMESTAMP()";

const BLOG_SELECT = `
  SELECT b.*,
         c.name AS category_name, c.slug AS category_slug,
         u.name AS author_name,
         ${imageColumns("fi", "fi_")},
         ${imageColumns("si", "si_")}
    FROM blogs b
    LEFT JOIN blog_categories c ON c.id = b.category_id
    LEFT JOIN users u ON u.id = b.author_id
    LEFT JOIN media fi ON fi.id = b.featured_image_id
    LEFT JOIN media si ON si.id = b.social_image_id`;

async function loadTags(blogIds: number[]): Promise<Map<number, TaxonomyRef[]>> {
  const map = new Map<number, TaxonomyRef[]>();
  if (blogIds.length === 0) return map;
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT bt.blog_id, t.id, t.name, t.slug
       FROM blog_tags bt JOIN tags t ON t.id = bt.tag_id
      WHERE bt.blog_id IN (?)
      ORDER BY t.name`,
    [blogIds],
  );
  for (const r of rows) {
    const list = map.get(Number(r.blog_id)) ?? [];
    list.push({ id: Number(r.id), name: String(r.name), slug: String(r.slug) });
    map.set(Number(r.blog_id), list);
  }
  return map;
}

function mapSummary(row: RowDataPacket, tags: TaxonomyRef[]) {
  return {
    id: Number(row.id),
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    status: row.status,
    isFeatured: Boolean(row.is_featured),
    readingTimeMinutes: row.reading_time_minutes === null ? null : Number(row.reading_time_minutes),
    publishedAt: row.published_at ? new Date(row.published_at).toISOString() : null,
    updatedAt: new Date(row.updated_at).toISOString(),
    version: Number(row.version),
    createdAt: new Date(row.created_at).toISOString(),
    category: row.category_id ? { id: Number(row.category_id), name: row.category_name, slug: row.category_slug } : null,
    author: row.author_id ? { id: Number(row.author_id), name: row.author_name } : null,
    featuredImage: mapImage(row, "fi_"),
    tags,
  };
}

async function hydrate(rows: RowDataPacket[]) {
  const tagMap = await loadTags(rows.map((r) => Number(r.id)));
  return rows.map((r) => mapSummary(r, tagMap.get(Number(r.id)) ?? []));
}

// ---------- Admin ----------

const ADMIN_SORT: Record<BlogListQuery["sort"], string> = {
  updated_at: "b.updated_at",
  published_at: "b.published_at",
  created_at: "b.created_at",
  title: "b.title",
};

export async function listAdminBlogs(query: BlogListQuery) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (query.q) {
    where.push("(b.title LIKE ? OR b.slug LIKE ? OR b.excerpt LIKE ?)");
    const like = `%${query.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    params.push(like, like, like);
  }
  if (query.status !== "all") {
    where.push("b.status = ?");
    params.push(query.status);
  }
  if (query.categoryId) {
    where.push("b.category_id = ?");
    params.push(query.categoryId);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [[{ total }]] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM blogs b ${whereSql}`, params);
  const [rows] = await db.query<RowDataPacket[]>(
    `${BLOG_SELECT} ${whereSql}
     ORDER BY ${ADMIN_SORT[query.sort]} ${query.order === "asc" ? "ASC" : "DESC"}, b.id DESC
     LIMIT ? OFFSET ?`,
    [...params, query.limit, offsetFor(query.page, query.limit)],
  );

  return { items: await hydrate(rows), pagination: makePagination(query.page, query.limit, Number(total)) };
}

async function fetchBlogRow(id: number): Promise<RowDataPacket | null> {
  const [rows] = await db.query<RowDataPacket[]>(`${BLOG_SELECT} WHERE b.id = ? LIMIT 1`, [id]);
  return rows[0] ?? null;
}

/** Full record for the editor and the authenticated preview. Includes drafts. */
export async function getAdminBlog(id: number) {
  const row = await fetchBlogRow(id);
  if (!row) throw new ApiError(404, "Blog not found");
  const [summary] = await hydrate([row]);
  return {
    ...summary,
    content: row.content ?? "",
    authorId: row.author_id ? Number(row.author_id) : null,
    categoryId: row.category_id ? Number(row.category_id) : null,
    featuredImageId: row.fi_id ? Number(row.fi_id) : null,
    socialImageId: row.si_id ? Number(row.si_id) : null,
    socialImage: mapImage(row, "si_"),
    tagIds: summary.tags.map((t) => t.id),
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    canonicalUrl: row.canonical_url,
    ogTitle: row.og_title,
    ogDescription: row.og_description,
  };
}

async function resolveAuthorId(auth: AuthContext, requested: number | null | undefined): Promise<number> {
  if (requested === undefined || requested === null || requested === auth.user.id) return auth.user.id;
  if (auth.user.role !== "admin") {
    throw new ApiError(403, "Editors can only be set as the author of their own content");
  }
  await assertExists("users", [requested], "authorId", "Author");
  return requested;
}

async function replaceTags(conn: PoolConnection, blogId: number, tagIds: number[]) {
  await conn.query("DELETE FROM blog_tags WHERE blog_id = ?", [blogId]);
  if (tagIds.length) {
    await conn.query("INSERT INTO blog_tags (blog_id, tag_id) VALUES ?", [tagIds.map((t) => [blogId, t])]);
  }
}

async function validateRelations(input: { categoryId?: number | null; featuredImageId?: number | null; socialImageId?: number | null; tagIds?: number[] }) {
  if (input.categoryId) await assertExists("blog_categories", [input.categoryId], "categoryId", "Category");
  if (input.tagIds?.length) await assertExists("tags", input.tagIds, "tagIds", "Tag");
  const images = [input.featuredImageId, input.socialImageId].filter((v): v is number => Boolean(v));
  await assertImageIds(images);
}

export async function createBlog(input: CreateBlogInput, auth: AuthContext, ip: string | null) {
  await validateRelations(input);
  const authorId = await resolveAuthorId(auth, input.authorId);

  let slug: string;
  if (input.slug) {
    await assertSlugAvailable("blogs", input.slug);
    slug = input.slug;
  } else {
    slug = await uniqueSlug("blogs", slugify(input.title));
  }

  const content = sanitizeRichText(input.content);
  const publishedAt = input.status === "published" ? (input.publishedAt ?? nowUtc()) : input.publishedAt;

  const id = await withTransaction(async (conn) => {
    const [result] = await conn.query<ResultSetHeader>(
      `INSERT INTO blogs
         (title, slug, excerpt, content, reading_time_minutes, featured_image_id, social_image_id, category_id, author_id,
          status, is_featured, published_at, seo_title, seo_description, canonical_url, og_title, og_description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.title,
        slug,
        input.excerpt ?? null,
        content,
        readingTimeMinutes(content),
        input.featuredImageId ?? null,
        input.socialImageId ?? null,
        input.categoryId ?? null,
        authorId,
        input.status,
        input.isFeatured,
        publishedAt ?? null,
        input.seoTitle ?? null,
        input.seoDescription ?? null,
        input.canonicalUrl ?? null,
        input.ogTitle ?? null,
        input.ogDescription ?? null,
      ],
    );
    await replaceTags(conn, result.insertId, input.tagIds);
    return result.insertId;
  });

  scheduleRevalidation(["blogs", `blog:${slug}`]);
  await logActivity({ userId: auth.user.id, action: "blog.created", entityType: "blog", entityId: id, summary: `Created "${input.title}"`, ipAddress: ip });
  if (input.status === "published") {
    await logActivity({ userId: auth.user.id, action: "blog.published", entityType: "blog", entityId: id, summary: `Published "${input.title}"`, ipAddress: ip });
  }
  return getAdminBlog(id);
}

export async function updateBlog(id: number, input: UpdateBlogInput, auth: AuthContext, ip: string | null) {
  const current = await fetchBlogRow(id);
  if (!current) throw new ApiError(404, "Blog not found");

  if (input.expectedVersion !== undefined && Number(current.version) !== input.expectedVersion) {
    throw new ApiError(409, "This blog was changed in another session. Reload it before saving again.");
  }
  requireUnpublishConfirmation(current.status, input.status ?? current.status, input.confirmUnpublish);

  await validateRelations(input);

  const sets: string[] = [];
  const params: unknown[] = [];
  const set = (column: string, value: unknown) => {
    sets.push(`${column} = ?`);
    params.push(value);
  };

  if (input.title !== undefined) set("title", input.title);
  if (input.slug && input.slug !== current.slug) {
    await assertSlugAvailable("blogs", input.slug, id);
    set("slug", input.slug);
  }
  if (input.excerpt !== undefined) set("excerpt", input.excerpt);
  if (input.content !== undefined) {
    const content = sanitizeRichText(input.content);
    set("content", content);
    set("reading_time_minutes", readingTimeMinutes(content));
  }
  if (input.featuredImageId !== undefined) set("featured_image_id", input.featuredImageId);
  if (input.socialImageId !== undefined) set("social_image_id", input.socialImageId);
  if (input.categoryId !== undefined) set("category_id", input.categoryId);
  if (input.authorId !== undefined) set("author_id", await resolveAuthorId(auth, input.authorId));
  if (input.isFeatured !== undefined) set("is_featured", input.isFeatured);
  if (input.seoTitle !== undefined) set("seo_title", input.seoTitle);
  if (input.seoDescription !== undefined) set("seo_description", input.seoDescription);
  if (input.canonicalUrl !== undefined) set("canonical_url", input.canonicalUrl);
  if (input.ogTitle !== undefined) set("og_title", input.ogTitle);
  if (input.ogDescription !== undefined) set("og_description", input.ogDescription);

  const nextStatus = input.status ?? current.status;
  let nextPublishedAt: Date | null = input.publishedAt !== undefined ? input.publishedAt : current.published_at ? new Date(current.published_at) : null;
  if (nextStatus === "published" && !nextPublishedAt) nextPublishedAt = nowUtc();
  if (input.status !== undefined) set("status", input.status);
  if (input.status !== undefined || input.publishedAt !== undefined) set("published_at", nextPublishedAt);

  // Every save bumps version, including tag-only changes. The version check and the write are one statement.
  const versionClause = input.expectedVersion !== undefined ? " AND version = ?" : "";
  const versionParams = input.expectedVersion !== undefined ? [input.expectedVersion] : [];

  await withTransaction(async (conn) => {
    const [result] = await conn.query<ResultSetHeader>(
      `UPDATE blogs SET version = version + 1${sets.map((s) => `, ${s}`).join("")} WHERE id = ?${versionClause}`,
      [...params, id, ...versionParams],
    );
    if (result.affectedRows === 0) {
      throw new ApiError(409, "This blog was changed in another session. Reload it before saving again.");
    }
    if (input.tagIds !== undefined) await replaceTags(conn, id, input.tagIds);
  });

  const title = input.title ?? current.title;
  const becamePublished = current.status !== "published" && nextStatus === "published";
  const becameUnpublished = current.status === "published" && nextStatus !== "published";
  const action = becamePublished ? "blog.published" : becameUnpublished ? "blog.unpublished" : "blog.updated";
  scheduleRevalidation(["blogs", `blog:${current.slug}`, `blog:${input.slug ?? current.slug}`]);
  await logActivity({ userId: auth.user.id, action, entityType: "blog", entityId: id, summary: `Updated "${title}"`, ipAddress: ip });

  return getAdminBlog(id);
}

export async function deleteBlog(id: number, auth: AuthContext, ip: string | null) {
  const row = await fetchBlogRow(id);
  if (!row) throw new ApiError(404, "Blog not found");
  await db.query("DELETE FROM blogs WHERE id = ?", [id]);
  scheduleRevalidation(["blogs", `blog:${row.slug}`]);
  await logActivity({ userId: auth.user.id, action: "blog.deleted", entityType: "blog", entityId: id, summary: `Deleted "${row.title}"`, ipAddress: ip });
}

export async function duplicateBlog(id: number, auth: AuthContext, ip: string | null) {
  const row = await fetchBlogRow(id);
  if (!row) throw new ApiError(404, "Blog not found");

  const title = `${String(row.title)} (Copy)`.slice(0, 255);
  const slug = await uniqueSlug("blogs", slugify(`${row.slug}-copy`));

  const newId = await withTransaction(async (conn) => {
    const [result] = await conn.query<ResultSetHeader>(
      `INSERT INTO blogs
         (title, slug, excerpt, content, reading_time_minutes, featured_image_id, social_image_id, category_id, author_id,
          status, is_featured, published_at, seo_title, seo_description, canonical_url, og_title, og_description)
       SELECT ?, ?, excerpt, content, reading_time_minutes, featured_image_id, social_image_id, category_id, ?,
              'draft', 0, NULL, seo_title, seo_description, canonical_url, og_title, og_description
         FROM blogs WHERE id = ?`,
      [title, slug, auth.user.id, id],
    );
    await conn.query("INSERT INTO blog_tags (blog_id, tag_id) SELECT ?, tag_id FROM blog_tags WHERE blog_id = ?", [result.insertId, id]);
    return result.insertId;
  });

  await logActivity({ userId: auth.user.id, action: "blog.created", entityType: "blog", entityId: newId, summary: `Duplicated "${row.title}"`, ipAddress: ip });
  return getAdminBlog(newId);
}

export type BlogBulkAction = "publish" | "unpublish" | "archive" | "feature" | "unfeature" | "delete";

export async function bulkBlogs(ids: number[], action: BlogBulkAction, auth: AuthContext, ip: string | null, confirmUnpublish?: boolean) {
  requireBulkRemovalConfirmation(action, confirmUnpublish);
  const unique = [...new Set(ids)];
  const [titles] = await db.query<RowDataPacket[]>("SELECT id, title, slug FROM blogs WHERE id IN (?)", [unique]);
  if (titles.length === 0) throw new ApiError(404, "None of the selected blogs were found");

  const statements: Record<Exclude<BlogBulkAction, "delete">, string> = {
    publish: "version = version + 1, status = 'published', published_at = COALESCE(published_at, UTC_TIMESTAMP())",
    unpublish: "version = version + 1, status = 'draft'",
    archive: "version = version + 1, status = 'archived'",
    feature: "version = version + 1, is_featured = 1",
    unfeature: "version = version + 1, is_featured = 0",
  };

  if (action === "delete") {
    await db.query("DELETE FROM blogs WHERE id IN (?)", [unique]);
  } else {
    await db.query(`UPDATE blogs SET ${statements[action]} WHERE id IN (?)`, [unique]);
  }

  const logAction = action === "publish" ? "blog.published" : action === "unpublish" ? "blog.unpublished" : action === "delete" ? "blog.deleted" : "blog.updated";
  scheduleRevalidation(titles.flatMap((row) => ["blogs", `blog:${row.slug}`]));
  for (const row of titles) {
    await logActivity({ userId: auth.user.id, action: logAction, entityType: "blog", entityId: row.id, summary: `${action} "${row.title}"`, ipAddress: ip });
  }
  return { affected: titles.length };
}

// ---------- Public ----------

export async function listPublicBlogs(query: PublicBlogListQuery) {
  const where = [PUBLIC_BLOG_CONDITION];
  const params: unknown[] = [];
  if (query.q) {
    where.push("(b.title LIKE ? OR b.excerpt LIKE ?)");
    const like = `%${query.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    params.push(like, like);
  }
  if (query.category) {
    where.push("c.slug = ?");
    params.push(query.category);
  }
  if (query.tag) {
    where.push("EXISTS (SELECT 1 FROM blog_tags bt JOIN tags t ON t.id = bt.tag_id WHERE bt.blog_id = b.id AND t.slug = ?)");
    params.push(query.tag);
  }
  if (query.featured !== undefined) {
    where.push("b.is_featured = ?");
    params.push(query.featured ? 1 : 0);
  }
  const whereSql = `WHERE ${where.join(" AND ")}`;
  const sort = query.sort === "title" ? "b.title" : "b.published_at";

  const [[{ total }]] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM blogs b LEFT JOIN blog_categories c ON c.id = b.category_id ${whereSql}`, params);
  const [rows] = await db.query<RowDataPacket[]>(
    `${BLOG_SELECT} ${whereSql} ORDER BY ${sort} ${query.order === "asc" ? "ASC" : "DESC"}, b.id DESC LIMIT ? OFFSET ?`,
    [...params, query.limit, offsetFor(query.page, query.limit)],
  );

  return { items: await hydrate(rows), pagination: makePagination(query.page, query.limit, Number(total)) };
}

/** Cheap existence check for the public site (HEAD): same rule as getPublicBlog, no content loaded. */
export async function publicBlogExists(slug: string): Promise<boolean> {
  const [rows] = await db.query<RowDataPacket[]>(`SELECT 1 FROM blogs b WHERE b.slug = ? AND ${PUBLIC_BLOG_CONDITION} LIMIT 1`, [slug]);
  return rows.length > 0;
}

export async function getPublicBlog(slug: string) {
  const [rows] = await db.query<RowDataPacket[]>(`${BLOG_SELECT} WHERE b.slug = ? AND ${PUBLIC_BLOG_CONDITION} LIMIT 1`, [slug]);
  const row = rows[0];
  if (!row) throw new ApiError(404, "Blog not found");
  const [summary] = await hydrate([row]);
  return {
    ...summary,
    content: row.content ?? "",
    seo: {
      title: row.seo_title,
      description: row.seo_description,
      canonicalUrl: row.canonical_url,
      ogTitle: row.og_title ?? row.seo_title,
      ogDescription: row.og_description ?? row.seo_description,
      socialImage: mapImage(row, "si_"),
    },
  };
}

export async function getRelatedBlogs(slug: string, limit: number) {
  const [rows] = await db.query<RowDataPacket[]>(`SELECT id, category_id FROM blogs b WHERE b.slug = ? AND ${PUBLIC_BLOG_CONDITION}`, [slug]);
  const base = rows[0];
  if (!base) throw new ApiError(404, "Blog not found");

  const [related] = await db.query<RowDataPacket[]>(
    `${BLOG_SELECT}
      WHERE ${PUBLIC_BLOG_CONDITION} AND b.id <> ?
      ORDER BY (b.category_id <=> ?) DESC, b.published_at DESC
      LIMIT ?`,
    [base.id, base.category_id, limit],
  );
  return hydrate(related);
}

export async function listPublicBlogCategories() {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT c.id, c.name, c.slug, COUNT(b.id) AS blog_count
       FROM blog_categories c
       LEFT JOIN blogs b ON b.category_id = c.id AND ${PUBLIC_BLOG_CONDITION}
      GROUP BY c.id, c.name, c.slug
      ORDER BY c.name`,
  );
  return rows.map((r) => ({ id: Number(r.id), name: r.name, slug: r.slug, count: Number(r.blog_count) }));
}
