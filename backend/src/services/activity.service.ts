import type { RowDataPacket } from "mysql2";
import { db } from "../config/database";
import { makePagination, offsetFor, type Pagination } from "../utils/pagination";

export interface ActivityInput {
  userId: number | null;
  action: string;
  entityType?: string;
  entityId?: string | number;
  /** Human-readable, short. Never include passwords, tokens or secrets. */
  summary?: string;
  ipAddress?: string | null;
}

export async function logActivity(input: ActivityInput) {
  await db.query(
    `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, summary, ip_address)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      input.userId,
      input.action,
      input.entityType ?? null,
      input.entityId === undefined ? null : String(input.entityId),
      input.summary ? input.summary.slice(0, 500) : null,
      input.ipAddress ? input.ipAddress.slice(0, 45) : null,
    ],
  );
}

export interface ActivityQuery {
  page: number;
  limit: number;
  action?: string;
  entityType?: string;
}

export async function listActivity(query: ActivityQuery): Promise<{ items: unknown[]; pagination: Pagination }> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (query.action) {
    where.push("a.action LIKE ?");
    params.push(`${query.action}%`);
  }
  if (query.entityType) {
    where.push("a.entity_type = ?");
    params.push(query.entityType);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [[{ total }]] = await db.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total FROM activity_logs a ${whereSql}`,
    params,
  );
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT a.id, a.action, a.entity_type, a.entity_id, a.summary, a.created_at,
            u.name AS user_name
       FROM activity_logs a
       LEFT JOIN users u ON u.id = a.user_id
       ${whereSql}
      ORDER BY a.created_at DESC, a.id DESC
      LIMIT ? OFFSET ?`,
    [...params, query.limit, offsetFor(query.page, query.limit)],
  );

  return {
    items: rows.map((r) => ({
      id: Number(r.id),
      action: r.action,
      entityType: r.entity_type,
      entityId: r.entity_id,
      summary: r.summary,
      userName: r.user_name,
      createdAt: new Date(r.created_at).toISOString(),
    })),
    pagination: makePagination(query.page, query.limit, Number(total)),
  };
}
