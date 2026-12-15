import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { db, withTransaction } from "../config/database";
import type { AuthContext } from "../models";
import { ApiError } from "../utils/http";
import { makePagination, offsetFor, type Pagination } from "../utils/pagination";
import { assertSlugAvailable, slugify, uniqueSlug, type SlugTable } from "../utils/slug";
import { logActivity } from "./activity.service";
import { scheduleRevalidation, tagsForTaxonomy } from "./revalidation.service";
import { PUBLIC_BLOG_CONDITION } from "./blogs.service";
import { PUBLIC_PROJECT_CONDITION } from "./projects.service";

export type TaxonomyKind = "blog-category" | "project-category" | "tag" | "service";

interface KindConfig {
  table: SlugTable;
  label: string;
  /** Correlated subquery counting how many items use the row aliased as `t`. */
  usage: string;
  /** Moves usage from `from` to `to`. Parameters are [to, from]. */
  move: string;
  /** Public count of published items using the row (only for the public listing). */
  publicUsage?: string;
  orderable: boolean;
}

const KINDS: Record<TaxonomyKind, KindConfig> = {
  "blog-category": {
    table: "blog_categories",
    label: "Blog category",
    usage: "SELECT COUNT(*) FROM blogs b WHERE b.category_id = t.id",
    move: "UPDATE blogs SET category_id = ? WHERE category_id = ?",
    publicUsage: `SELECT COUNT(*) FROM blogs b WHERE b.category_id = t.id AND ${PUBLIC_BLOG_CONDITION}`,
    orderable: false,
  },
  "project-category": {
    table: "project_categories",
    label: "Portfolio category",
    usage: "SELECT COUNT(*) FROM projects p WHERE p.category_id = t.id",
    move: "UPDATE projects SET category_id = ? WHERE category_id = ?",
    publicUsage: `SELECT COUNT(*) FROM projects p WHERE p.category_id = t.id AND ${PUBLIC_PROJECT_CONDITION}`,
    orderable: false,
  },
  tag: {
    table: "tags",
    label: "Tag",
    usage: "SELECT COUNT(*) FROM blog_tags bt WHERE bt.tag_id = t.id",
    move: "INSERT IGNORE INTO blog_tags (blog_id, tag_id) SELECT blog_id, ? FROM blog_tags WHERE tag_id = ?",
    orderable: false,
  },
  service: {
    table: "services",
    label: "Service",
    usage: "SELECT COUNT(*) FROM project_services ps WHERE ps.service_id = t.id",
    move: "INSERT IGNORE INTO project_services (project_id, service_id) SELECT project_id, ? FROM project_services WHERE service_id = ?",
    publicUsage: `SELECT COUNT(*) FROM project_services ps JOIN projects p ON p.id = ps.project_id WHERE ps.service_id = t.id AND ${PUBLIC_PROJECT_CONDITION}`,
    orderable: true,
  },
};

export interface TaxonomyInput {
  name?: string;
  slug?: string | null;
  displayOrder?: number;
}

function mapRow(kind: KindConfig, row: RowDataPacket) {
  return {
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    displayOrder: kind.orderable ? Number(row.display_order) : undefined,
    usageCount: Number(row.usage_count),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : undefined,
  };
}

export async function listTaxonomy(
  type: TaxonomyKind,
  query: { page: number; limit: number; q?: string },
): Promise<{ items: ReturnType<typeof mapRow>[]; pagination: Pagination }> {
  const kind = KINDS[type];
  const params: unknown[] = [];
  let whereSql = "";
  if (query.q) {
    whereSql = "WHERE (t.name LIKE ? OR t.slug LIKE ?)";
    const like = `%${query.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    params.push(like, like);
  }
  const order = kind.orderable ? "t.display_order, t.name" : "t.name";

  const [[{ total }]] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM ${kind.table} t ${whereSql}`, params);
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT t.*, (${kind.usage}) AS usage_count FROM ${kind.table} t ${whereSql}
     ORDER BY ${order} LIMIT ? OFFSET ?`,
    [...params, query.limit, offsetFor(query.page, query.limit)],
  );
  return { items: rows.map((r) => mapRow(kind, r)), pagination: makePagination(query.page, query.limit, Number(total)) };
}

/** Public listing with published counts, sorted for display. Used by the blog/portfolio filters. */
export async function listPublicTaxonomy(type: TaxonomyKind) {
  const kind = KINDS[type];
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT t.id, t.name, t.slug, (${kind.publicUsage ?? "SELECT 0"}) AS usage_count
       FROM ${kind.table} t ORDER BY ${kind.orderable ? "t.display_order, t.name" : "t.name"}`,
  );
  return rows.map((r) => ({ id: Number(r.id), name: r.name, slug: r.slug, count: Number(r.usage_count) }));
}

async function fetchOne(kind: KindConfig, id: number) {
  const [rows] = await db.query<RowDataPacket[]>(`SELECT t.*, (${kind.usage}) AS usage_count FROM ${kind.table} t WHERE t.id = ?`, [id]);
  return rows[0] ?? null;
}

export async function createTaxonomy(type: TaxonomyKind, input: { name: string; slug?: string | null; displayOrder?: number }, auth: AuthContext, ip: string | null) {
  const kind = KINDS[type];
  let slug: string;
  if (input.slug) {
    await assertSlugAvailable(kind.table, input.slug);
    slug = input.slug;
  } else {
    slug = await uniqueSlug(kind.table, slugify(input.name));
  }

  const [result] = await db.query<ResultSetHeader>(
    kind.orderable
      ? `INSERT INTO ${kind.table} (name, slug, display_order) VALUES (?, ?, ?)`
      : `INSERT INTO ${kind.table} (name, slug) VALUES (?, ?)`,
    kind.orderable ? [input.name, slug, input.displayOrder ?? 0] : [input.name, slug],
  );
  scheduleRevalidation(tagsForTaxonomy(type));
  await logActivity({ userId: auth.user.id, action: `${type}.created`, entityType: kind.table, entityId: result.insertId, summary: `Created ${kind.label.toLowerCase()} "${input.name}"`, ipAddress: ip });
  const row = await fetchOne(kind, result.insertId);
  return mapRow(kind, row as RowDataPacket);
}

export async function updateTaxonomy(type: TaxonomyKind, id: number, input: TaxonomyInput, auth: AuthContext, ip: string | null) {
  const kind = KINDS[type];
  const current = await fetchOne(kind, id);
  if (!current) throw new ApiError(404, `${kind.label} not found`);

  if (input.slug && input.slug !== current.slug) await assertSlugAvailable(kind.table, input.slug, id);

  const sets: string[] = [];
  const params: unknown[] = [];
  if (input.name !== undefined) {
    sets.push("name = ?");
    params.push(input.name);
  }
  if (input.slug) {
    sets.push("slug = ?");
    params.push(input.slug);
  }
  if (kind.orderable && input.displayOrder !== undefined) {
    sets.push("display_order = ?");
    params.push(input.displayOrder);
  }
  if (sets.length) {
    await db.query(`UPDATE ${kind.table} SET ${sets.join(", ")} WHERE id = ?`, [...params, id]);
  }
  scheduleRevalidation(tagsForTaxonomy(type));
  await logActivity({ userId: auth.user.id, action: `${type}.updated`, entityType: kind.table, entityId: id, summary: `Updated ${kind.label.toLowerCase()} "${input.name ?? current.name}"`, ipAddress: ip });
  return mapRow(kind, (await fetchOne(kind, id)) as RowDataPacket);
}

/**
 * Deletes an item. If it is in use, the request must name a replacement (reassignTo)
 * and all usage moves there in the same transaction. Otherwise the delete is refused.
 */
export async function deleteTaxonomy(type: TaxonomyKind, id: number, reassignTo: number | undefined, auth: AuthContext, ip: string | null) {
  const kind = KINDS[type];
  const current = await fetchOne(kind, id);
  if (!current) throw new ApiError(404, `${kind.label} not found`);

  const usage = Number(current.usage_count);
  if (usage > 0 && !reassignTo) {
    throw new ApiError(409, `${kind.label} "${current.name}" is used by ${usage} item(s). Choose a replacement to reassign them first.`);
  }
  if (reassignTo !== undefined) {
    if (reassignTo === id) throw new ApiError(422, "Choose a different item to reassign to");
    const target = await fetchOne(kind, reassignTo);
    if (!target) throw new ApiError(422, `Replacement ${kind.label.toLowerCase()} does not exist`);
  }

  await withTransaction(async (conn) => {
    if (usage > 0 && reassignTo !== undefined) {
      await conn.query(kind.move, [reassignTo, id]);
    }
    await conn.query(`DELETE FROM ${kind.table} WHERE id = ?`, [id]);
  });

  scheduleRevalidation(tagsForTaxonomy(type));
  await logActivity({ userId: auth.user.id, action: `${type}.deleted`, entityType: kind.table, entityId: id, summary: `Deleted ${kind.label.toLowerCase()} "${current.name}"${usage > 0 ? ` (${usage} reassigned)` : ""}`, ipAddress: ip });
}
