import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { PoolConnection } from "mysql2/promise";
import { db, withTransaction } from "../config/database";
import type { TaxonomyRef } from "../models";
import type { AuthContext } from "../models";
import type { ProjectListQuery, CreateProjectInput, PublicProjectListQuery, UpdateProjectInput } from "../validators/projects.validator";
import { assertExists } from "../utils/relations";
import { ApiError } from "../utils/http";
import { requireBulkRemovalConfirmation, requireUnpublishConfirmation } from "../utils/publishing";
import { scheduleRevalidation } from "./revalidation.service";
import { makePagination, offsetFor } from "../utils/pagination";
import { assertSlugAvailable, slugify, uniqueSlug } from "../utils/slug";
import { sanitizeRichText } from "../utils/sanitize";
import { nowUtc } from "../utils/time";
import { logActivity } from "./activity.service";
import { assertImageIds, imageColumns, mapImage, type PublicImage } from "./media.service";

export const PUBLIC_PROJECT_CONDITION = "p.status = 'published' AND p.published_at IS NOT NULL AND p.published_at <= UTC_TIMESTAMP()";

const PROJECT_SELECT = `
  SELECT p.*,
         c.name AS category_name, c.slug AS category_slug,
         ${imageColumns("cv", "cv_")},
         ${imageColumns("sc", "sc_")}
    FROM projects p
    LEFT JOIN project_categories c ON c.id = p.category_id
    LEFT JOIN media cv ON cv.id = p.cover_image_id
    LEFT JOIN media sc ON sc.id = p.social_image_id`;

interface GalleryItem extends PublicImage {
  caption: string | null;
  order: number;
}

/** Loads service and gallery relations for a set of projects in two queries (no N+1). */
async function loadRelations(projectIds: number[]) {
  const services = new Map<number, TaxonomyRef[]>();
  const gallery = new Map<number, GalleryItem[]>();
  if (projectIds.length === 0) return { services, gallery };

  const [serviceRows] = await db.query<RowDataPacket[]>(
    `SELECT ps.project_id, s.id, s.name, s.slug
       FROM project_services ps JOIN services s ON s.id = ps.service_id
      WHERE ps.project_id IN (?)
      ORDER BY s.display_order, s.name`,
    [projectIds],
  );
  for (const r of serviceRows) {
    const list = services.get(Number(r.project_id)) ?? [];
    list.push({ id: Number(r.id), name: String(r.name), slug: String(r.slug) });
    services.set(Number(r.project_id), list);
  }

  const [imageRows] = await db.query<RowDataPacket[]>(
    `SELECT pi.project_id, pi.caption, pi.display_order, ${imageColumns("m", "m_")}
       FROM project_images pi JOIN media m ON m.id = pi.media_id
      WHERE pi.project_id IN (?)
      ORDER BY pi.display_order, pi.id`,
    [projectIds],
  );
  for (const r of imageRows) {
    const image = mapImage(r, "m_");
    if (!image) continue;
    const list = gallery.get(Number(r.project_id)) ?? [];
    list.push({ ...image, caption: r.caption ?? null, order: Number(r.display_order) });
    gallery.set(Number(r.project_id), list);
  }
  return { services, gallery };
}

function mapSummary(row: RowDataPacket, services: TaxonomyRef[]) {
  return {
    id: Number(row.id),
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    status: row.status,
    isFeatured: Boolean(row.is_featured),
    displayOrder: Number(row.display_order),
    clientName: row.client_name,
    location: row.location,
    country: row.country,
    projectYear: row.project_year === null ? null : Number(row.project_year),
    projectArea: row.project_area,
    publishedAt: row.published_at ? new Date(row.published_at).toISOString() : null,
    updatedAt: new Date(row.updated_at).toISOString(),
    version: Number(row.version),
    createdAt: new Date(row.created_at).toISOString(),
    category: row.category_id ? { id: Number(row.category_id), name: row.category_name, slug: row.category_slug } : null,
    coverImage: mapImage(row, "cv_"),
    services,
  };
}

function mapDetail(row: RowDataPacket, services: TaxonomyRef[], gallery: GalleryItem[]) {
  return {
    ...mapSummary(row, services),
    description: row.description ?? "",
    categoryId: row.category_id ? Number(row.category_id) : null,
    coverImageId: row.cv_id ? Number(row.cv_id) : null,
    socialImageId: row.sc_id ? Number(row.sc_id) : null,
    socialImage: mapImage(row, "sc_"),
    serviceIds: services.map((s) => s.id),
    gallery,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    canonicalUrl: row.canonical_url,
    ogTitle: row.og_title,
    ogDescription: row.og_description,
  };
}

async function hydrate(rows: RowDataPacket[]) {
  const { services } = await loadRelations(rows.map((r) => Number(r.id)));
  return rows.map((r) => mapSummary(r, services.get(Number(r.id)) ?? []));
}

// ---------- Admin ----------

const ADMIN_SORT: Record<ProjectListQuery["sort"], string> = {
  display_order: "p.display_order",
  updated_at: "p.updated_at",
  published_at: "p.published_at",
  created_at: "p.created_at",
  title: "p.title",
};

function likeOf(q: string) {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

export async function listAdminProjects(query: ProjectListQuery) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (query.q) {
    where.push("(p.title LIKE ? OR p.client_name LIKE ? OR p.location LIKE ?)");
    const like = likeOf(query.q);
    params.push(like, like, like);
  }
  if (query.status !== "all") {
    where.push("p.status = ?");
    params.push(query.status);
  }
  if (query.categoryId) {
    where.push("p.category_id = ?");
    params.push(query.categoryId);
  }
  if (query.country) {
    where.push("p.country = ?");
    params.push(query.country);
  }
  if (query.year) {
    where.push("p.project_year = ?");
    params.push(query.year);
  }
  if (query.serviceId) {
    where.push("EXISTS (SELECT 1 FROM project_services ps WHERE ps.project_id = p.id AND ps.service_id = ?)");
    params.push(query.serviceId);
  }
  if (query.featured !== undefined) {
    where.push("p.is_featured = ?");
    params.push(query.featured ? 1 : 0);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [[{ total }]] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM projects p ${whereSql}`, params);
  const [rows] = await db.query<RowDataPacket[]>(
    `${PROJECT_SELECT} ${whereSql}
     ORDER BY ${ADMIN_SORT[query.sort]} ${query.order === "asc" ? "ASC" : "DESC"}, p.id DESC
     LIMIT ? OFFSET ?`,
    [...params, query.limit, offsetFor(query.page, query.limit)],
  );
  return { items: await hydrate(rows), pagination: makePagination(query.page, query.limit, Number(total)) };
}

async function fetchProjectRow(id: number): Promise<RowDataPacket | null> {
  const [rows] = await db.query<RowDataPacket[]>(`${PROJECT_SELECT} WHERE p.id = ? LIMIT 1`, [id]);
  return rows[0] ?? null;
}

export async function getAdminProject(id: number) {
  const row = await fetchProjectRow(id);
  if (!row) throw new ApiError(404, "Project not found");
  const { services, gallery } = await loadRelations([id]);
  return mapDetail(row, services.get(id) ?? [], gallery.get(id) ?? []);
}

async function validateRelations(input: { categoryId?: number | null; serviceIds?: number[]; coverImageId?: number | null; socialImageId?: number | null; gallery?: { mediaId: number }[] }) {
  if (input.categoryId) await assertExists("project_categories", [input.categoryId], "categoryId", "Category");
  if (input.serviceIds?.length) await assertExists("services", input.serviceIds, "serviceIds", "Service");
  const images = [input.coverImageId, input.socialImageId, ...(input.gallery?.map((g) => g.mediaId) ?? [])].filter(
    (v): v is number => Boolean(v),
  );
  await assertImageIds(images);
}

async function replaceRelations(conn: PoolConnection, projectId: number, serviceIds: number[] | undefined, gallery: { mediaId: number; caption?: string | null }[] | undefined) {
  if (serviceIds !== undefined) {
    await conn.query("DELETE FROM project_services WHERE project_id = ?", [projectId]);
    if (serviceIds.length) {
      await conn.query("INSERT INTO project_services (project_id, service_id) VALUES ?", [serviceIds.map((s) => [projectId, s])]);
    }
  }
  if (gallery !== undefined) {
    await conn.query("DELETE FROM project_images WHERE project_id = ?", [projectId]);
    if (gallery.length) {
      await conn.query(
        "INSERT INTO project_images (project_id, media_id, caption, display_order) VALUES ?",
        [gallery.map((g, index) => [projectId, g.mediaId, g.caption ?? null, index])],
      );
    }
  }
}

export async function createProject(input: CreateProjectInput, auth: AuthContext, ip: string | null) {
  await validateRelations(input);

  let slug: string;
  if (input.slug) {
    await assertSlugAvailable("projects", input.slug);
    slug = input.slug;
  } else {
    slug = await uniqueSlug("projects", slugify(input.title));
  }

  const publishedAt = input.status === "published" ? (input.publishedAt ?? nowUtc()) : input.publishedAt;
  const description = sanitizeRichText(input.description);

  const id = await withTransaction(async (conn) => {
    const [result] = await conn.query<ResultSetHeader>(
      `INSERT INTO projects
         (title, slug, excerpt, description, client_name, location, country, project_year, project_area,
          cover_image_id, social_image_id, category_id, status, is_featured, display_order, published_at,
          seo_title, seo_description, canonical_url, og_title, og_description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.title,
        slug,
        input.excerpt ?? null,
        description,
        input.clientName ?? null,
        input.location ?? null,
        input.country ?? null,
        input.projectYear,
        input.projectArea ?? null,
        input.coverImageId ?? null,
        input.socialImageId ?? null,
        input.categoryId ?? null,
        input.status,
        input.isFeatured,
        input.displayOrder,
        publishedAt ?? null,
        input.seoTitle ?? null,
        input.seoDescription ?? null,
        input.canonicalUrl ?? null,
        input.ogTitle ?? null,
        input.ogDescription ?? null,
      ],
    );
    await replaceRelations(conn, result.insertId, input.serviceIds, input.gallery);
    return result.insertId;
  });

  scheduleRevalidation(["projects", `project:${slug}`, "services"]);
  await logActivity({ userId: auth.user.id, action: "project.created", entityType: "project", entityId: id, summary: `Created "${input.title}"`, ipAddress: ip });
  if (input.status === "published") {
    await logActivity({ userId: auth.user.id, action: "project.published", entityType: "project", entityId: id, summary: `Published "${input.title}"`, ipAddress: ip });
  }
  return getAdminProject(id);
}

export async function updateProject(id: number, input: UpdateProjectInput, auth: AuthContext, ip: string | null) {
  const current = await fetchProjectRow(id);
  if (!current) throw new ApiError(404, "Project not found");

  if (input.expectedVersion !== undefined && Number(current.version) !== input.expectedVersion) {
    throw new ApiError(409, "This project was changed in another session. Reload it before saving again.");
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
    await assertSlugAvailable("projects", input.slug, id);
    set("slug", input.slug);
  }
  if (input.excerpt !== undefined) set("excerpt", input.excerpt);
  if (input.description !== undefined) set("description", sanitizeRichText(input.description));
  if (input.clientName !== undefined) set("client_name", input.clientName);
  if (input.location !== undefined) set("location", input.location);
  if (input.country !== undefined) set("country", input.country);
  if (input.projectYear !== undefined) set("project_year", input.projectYear);
  if (input.projectArea !== undefined) set("project_area", input.projectArea);
  if (input.coverImageId !== undefined) set("cover_image_id", input.coverImageId);
  if (input.socialImageId !== undefined) set("social_image_id", input.socialImageId);
  if (input.categoryId !== undefined) set("category_id", input.categoryId);
  if (input.isFeatured !== undefined) set("is_featured", input.isFeatured);
  if (input.displayOrder !== undefined) set("display_order", input.displayOrder);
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

  const versionClause = input.expectedVersion !== undefined ? " AND version = ?" : "";
  const versionParams = input.expectedVersion !== undefined ? [input.expectedVersion] : [];

  await withTransaction(async (conn) => {
    const [result] = await conn.query<ResultSetHeader>(
      `UPDATE projects SET version = version + 1${sets.map((s) => `, ${s}`).join("")} WHERE id = ?${versionClause}`,
      [...params, id, ...versionParams],
    );
    if (result.affectedRows === 0) {
      throw new ApiError(409, "This project was changed in another session. Reload it before saving again.");
    }
    await replaceRelations(conn, id, input.serviceIds, input.gallery);
  });

  const title = input.title ?? current.title;
  const becamePublished = current.status !== "published" && nextStatus === "published";
  const becameUnpublished = current.status === "published" && nextStatus !== "published";
  const action = becamePublished ? "project.published" : becameUnpublished ? "project.unpublished" : "project.updated";
  scheduleRevalidation(["projects", `project:${current.slug}`, ...(input.serviceIds !== undefined ? ["services"] : [])]);
  await logActivity({ userId: auth.user.id, action, entityType: "project", entityId: id, summary: `Updated "${title}"`, ipAddress: ip });

  return getAdminProject(id);
}

export async function deleteProject(id: number, auth: AuthContext, ip: string | null) {
  const row = await fetchProjectRow(id);
  if (!row) throw new ApiError(404, "Project not found");
  await db.query("DELETE FROM projects WHERE id = ?", [id]);
  scheduleRevalidation(["projects", `project:${row.slug}`, "services"]);
  await logActivity({ userId: auth.user.id, action: "project.deleted", entityType: "project", entityId: id, summary: `Deleted "${row.title}"`, ipAddress: ip });
}

export async function duplicateProject(id: number, auth: AuthContext, ip: string | null) {
  const row = await fetchProjectRow(id);
  if (!row) throw new ApiError(404, "Project not found");

  const title = `${String(row.title)} (Copy)`.slice(0, 255);
  const slug = await uniqueSlug("projects", slugify(`${row.slug}-copy`));

  const newId = await withTransaction(async (conn) => {
    const [result] = await conn.query<ResultSetHeader>(
      `INSERT INTO projects
         (title, slug, excerpt, description, client_name, location, country, project_year, project_area,
          cover_image_id, social_image_id, category_id, status, is_featured, display_order, published_at,
          seo_title, seo_description, canonical_url, og_title, og_description)
       SELECT ?, ?, excerpt, description, client_name, location, country, project_year, project_area,
              cover_image_id, social_image_id, category_id, 'draft', 0, display_order, NULL,
              seo_title, seo_description, canonical_url, og_title, og_description
         FROM projects WHERE id = ?`,
      [title, slug, id],
    );
    await conn.query("INSERT INTO project_services (project_id, service_id) SELECT ?, service_id FROM project_services WHERE project_id = ?", [result.insertId, id]);
    await conn.query(
      "INSERT INTO project_images (project_id, media_id, caption, display_order) SELECT ?, media_id, caption, display_order FROM project_images WHERE project_id = ?",
      [result.insertId, id],
    );
    return result.insertId;
  });

  await logActivity({ userId: auth.user.id, action: "project.created", entityType: "project", entityId: newId, summary: `Duplicated "${row.title}"`, ipAddress: ip });
  return getAdminProject(newId);
}

export type ProjectBulkAction = "publish" | "unpublish" | "archive" | "feature" | "unfeature" | "delete";

export async function bulkProjects(ids: number[], action: ProjectBulkAction, auth: AuthContext, ip: string | null, confirmUnpublish?: boolean) {
  requireBulkRemovalConfirmation(action, confirmUnpublish);
  const unique = [...new Set(ids)];
  const [titles] = await db.query<RowDataPacket[]>("SELECT id, title, slug FROM projects WHERE id IN (?)", [unique]);
  if (titles.length === 0) throw new ApiError(404, "None of the selected projects were found");

  if (action === "delete") {
    await db.query("DELETE FROM projects WHERE id IN (?)", [unique]);
  } else {
    const statements: Record<Exclude<ProjectBulkAction, "delete">, string> = {
      publish: "version = version + 1, status = 'published', published_at = COALESCE(published_at, UTC_TIMESTAMP())",
      unpublish: "version = version + 1, status = 'draft'",
      archive: "version = version + 1, status = 'archived'",
      feature: "version = version + 1, is_featured = 1",
      unfeature: "version = version + 1, is_featured = 0",
    };
    await db.query(`UPDATE projects SET ${statements[action]} WHERE id IN (?)`, [unique]);
  }

  const logAction = action === "publish" ? "project.published" : action === "unpublish" ? "project.unpublished" : action === "delete" ? "project.deleted" : "project.updated";
  scheduleRevalidation(titles.flatMap((row) => ["projects", `project:${row.slug}`]));
  for (const row of titles) {
    await logActivity({ userId: auth.user.id, action: logAction, entityType: "project", entityId: row.id, summary: `${action} "${row.title}"`, ipAddress: ip });
  }
  return { affected: titles.length };
}

// ---------- Public ----------

export async function listPublicProjects(query: PublicProjectListQuery) {
  const where = [PUBLIC_PROJECT_CONDITION];
  const params: unknown[] = [];
  if (query.q) {
    where.push("(p.title LIKE ? OR p.excerpt LIKE ? OR p.location LIKE ?)");
    const like = likeOf(query.q);
    params.push(like, like, like);
  }
  if (query.category) {
    where.push("c.slug = ?");
    params.push(query.category);
  }
  if (query.country) {
    where.push("p.country = ?");
    params.push(query.country);
  }
  if (query.year) {
    where.push("p.project_year = ?");
    params.push(query.year);
  }
  if (query.service) {
    where.push("EXISTS (SELECT 1 FROM project_services ps JOIN services s ON s.id = ps.service_id WHERE ps.project_id = p.id AND s.slug = ?)");
    params.push(query.service);
  }
  if (query.featured !== undefined) {
    where.push("p.is_featured = ?");
    params.push(query.featured ? 1 : 0);
  }
  const whereSql = `WHERE ${where.join(" AND ")}`;
  const sort = query.sort === "title" ? "p.title" : query.sort === "published_at" ? "p.published_at" : "p.display_order";
  const direction = query.order === "asc" ? "ASC" : "DESC";

  const [[{ total }]] = await db.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total FROM projects p LEFT JOIN project_categories c ON c.id = p.category_id ${whereSql}`,
    params,
  );
  const [rows] = await db.query<RowDataPacket[]>(
    `${PROJECT_SELECT} ${whereSql} ORDER BY ${sort} ${direction}, p.published_at DESC, p.id DESC LIMIT ? OFFSET ?`,
    [...params, query.limit, offsetFor(query.page, query.limit)],
  );
  return { items: await hydrate(rows), pagination: makePagination(query.page, query.limit, Number(total)) };
}

/** Cheap existence check for the public site (HEAD): same rule as getPublicProject, no content loaded. */
export async function publicProjectExists(slug: string): Promise<boolean> {
  const [rows] = await db.query<RowDataPacket[]>(`SELECT 1 FROM projects p WHERE p.slug = ? AND ${PUBLIC_PROJECT_CONDITION} LIMIT 1`, [slug]);
  return rows.length > 0;
}

export async function getPublicProject(slug: string) {
  const [rows] = await db.query<RowDataPacket[]>(`${PROJECT_SELECT} WHERE p.slug = ? AND ${PUBLIC_PROJECT_CONDITION} LIMIT 1`, [slug]);
  const row = rows[0];
  if (!row) throw new ApiError(404, "Project not found");
  const { services, gallery } = await loadRelations([Number(row.id)]);
  const detail = mapDetail(row, services.get(Number(row.id)) ?? [], gallery.get(Number(row.id)) ?? []);
  return {
    ...detail,
    seo: {
      title: detail.seoTitle,
      description: detail.seoDescription,
      canonicalUrl: detail.canonicalUrl,
      ogTitle: detail.ogTitle ?? detail.seoTitle,
      ogDescription: detail.ogDescription ?? detail.seoDescription,
      socialImage: detail.socialImage,
    },
  };
}

export async function getRelatedProjects(slug: string, limit: number) {
  const [rows] = await db.query<RowDataPacket[]>(`SELECT id, category_id FROM projects p WHERE p.slug = ? AND ${PUBLIC_PROJECT_CONDITION}`, [slug]);
  const base = rows[0];
  if (!base) throw new ApiError(404, "Project not found");

  // Same category first, then projects sharing a service, then the rest; newest first within each.
  const [related] = await db.query<RowDataPacket[]>(
    `${PROJECT_SELECT}
      WHERE ${PUBLIC_PROJECT_CONDITION} AND p.id <> ?
      ORDER BY (p.category_id <=> ?) DESC,
               (EXISTS (SELECT 1 FROM project_services a JOIN project_services b ON b.service_id = a.service_id WHERE a.project_id = ? AND b.project_id = p.id)) DESC,
               p.display_order ASC, p.published_at DESC
      LIMIT ?`,
    [base.id, base.category_id, base.id, limit],
  );
  return hydrate(related);
}

export async function listPublicProjectCategories() {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT c.id, c.name, c.slug, COUNT(p.id) AS project_count
       FROM project_categories c
       LEFT JOIN projects p ON p.category_id = c.id AND ${PUBLIC_PROJECT_CONDITION}
      GROUP BY c.id, c.name, c.slug
      ORDER BY c.name`,
  );
  return rows.map((r) => ({ id: Number(r.id), name: r.name, slug: r.slug, count: Number(r.project_count) }));
}

/** Distinct countries and years of published projects, for filter controls. */
export async function listPublicProjectFilters() {
  const [countries] = await db.query<RowDataPacket[]>(
    `SELECT DISTINCT p.country FROM projects p WHERE ${PUBLIC_PROJECT_CONDITION} AND p.country IS NOT NULL ORDER BY p.country`,
  );
  const [years] = await db.query<RowDataPacket[]>(
    `SELECT DISTINCT p.project_year FROM projects p WHERE ${PUBLIC_PROJECT_CONDITION} AND p.project_year IS NOT NULL ORDER BY p.project_year DESC`,
  );
  return {
    countries: countries.map((r) => r.country as string),
    years: years.map((r) => Number(r.project_year)),
  };
}

/**
 * Saves a new display order for the given projects. They take the lowest current value and count up in the
 * requested order, so projects outside the list keep their place. Runs in one transaction.
 */
export async function reorderProjects(ids: number[], auth: AuthContext, ip: string | null) {
  if (new Set(ids).size !== ids.length) throw new ApiError(422, "Each project may appear only once in the order");

  const count = await withTransaction(async (conn) => {
    const [rows] = await conn.query<RowDataPacket[]>("SELECT id, display_order FROM projects WHERE id IN (?) FOR UPDATE", [ids]);
    if (rows.length !== ids.length) throw new ApiError(404, "Some projects no longer exist. Reload the list and try again.");

    const base = Math.min(...rows.map((r) => Number(r.display_order)));
    for (let index = 0; index < ids.length; index += 1) {
      await conn.query("UPDATE projects SET display_order = ?, version = version + 1 WHERE id = ?", [base + index, ids[index]]);
    }
    return rows.length;
  });

  scheduleRevalidation(["projects"]);
  await logActivity({ userId: auth.user.id, action: "project.reordered", entityType: "project", summary: `Reordered ${count} project(s)`, ipAddress: ip });
  return { affected: count };
}
