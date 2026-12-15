import type { RowDataPacket } from "mysql2";
import { db } from "../config/database";
import { ApiError } from "./http";

export type RelationTable = "blog_categories" | "project_categories" | "tags" | "services" | "users";

/** Rejects ids that do not exist in the given table (instead of failing on a foreign key). */
export async function assertExists(table: RelationTable, ids: number[], field: string, label: string) {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return;
  const activeOnly = table === "users" ? " AND is_active = 1" : "";
  const [rows] = await db.query<RowDataPacket[]>(`SELECT id FROM ${table} WHERE id IN (?)${activeOnly}`, [unique]);
  const found = new Set(rows.map((r) => Number(r.id)));
  const missing = unique.filter((id) => !found.has(id));
  if (missing.length) {
    throw new ApiError(422, "Validation failed", [{ field, message: `${label} does not exist` }]);
  }
}
