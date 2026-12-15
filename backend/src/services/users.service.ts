import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "../config/database";
import type { AuthContext, Role } from "../models";
import { ApiError } from "../utils/http";
import { makePagination, offsetFor, type Pagination } from "../utils/pagination";
import { logActivity } from "./activity.service";
import { hashPassword, revokeUserSessions } from "./auth.service";

export interface UserListQuery {
  page: number;
  limit: number;
  q?: string;
  role?: Role;
  active?: boolean;
}

function mapUser(row: RowDataPacket) {
  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    role: row.role as Role,
    isActive: Boolean(row.is_active),
    lastLoginAt: row.last_login_at ? new Date(row.last_login_at).toISOString() : null,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function listUsers(query: UserListQuery): Promise<{ items: ReturnType<typeof mapUser>[]; pagination: Pagination }> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (query.q) {
    where.push("(name LIKE ? OR email LIKE ?)");
    const like = `%${query.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    params.push(like, like);
  }
  if (query.role) {
    where.push("role = ?");
    params.push(query.role);
  }
  if (query.active !== undefined) {
    where.push("is_active = ?");
    params.push(query.active ? 1 : 0);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [[{ total }]] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM users ${whereSql}`, params);
  // password_hash is never selected.
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT id, name, email, role, is_active, last_login_at, created_at FROM users ${whereSql}
     ORDER BY name, id LIMIT ? OFFSET ?`,
    [...params, query.limit, offsetFor(query.page, query.limit)],
  );
  return { items: rows.map(mapUser), pagination: makePagination(query.page, query.limit, Number(total)) };
}

async function fetchUser(id: number): Promise<RowDataPacket | null> {
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT id, name, email, role, is_active, last_login_at, created_at FROM users WHERE id = ? LIMIT 1",
    [id],
  );
  return rows[0] ?? null;
}

async function assertEmailFree(email: string, exceptId?: number) {
  const [rows] = await db.query<RowDataPacket[]>("SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1", [email, exceptId ?? 0]);
  if (rows.length) throw new ApiError(409, "This email address is already in use", [{ field: "email", message: "Email already in use" }]);
}

export async function createUser(input: { name: string; email: string; role: Role; password: string }, auth: AuthContext, ip: string | null) {
  await assertEmailFree(input.email);
  const hash = await hashPassword(input.password);
  const [result] = await db.query<ResultSetHeader>(
    "INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)",
    [input.name, input.email, hash, input.role],
  );
  await logActivity({ userId: auth.user.id, action: "user.created", entityType: "user", entityId: result.insertId, summary: `Created ${input.role} account`, ipAddress: ip });
  return mapUser((await fetchUser(result.insertId)) as RowDataPacket);
}

async function countOtherActiveAdmins(exceptId: number) {
  const [[row]] = await db.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND is_active = 1 AND id <> ?",
    [exceptId],
  );
  return Number(row.c);
}

/**
 * Updates a user. The last active administrator cannot be demoted or deactivated.
 * Sessions are revoked when the account is deactivated or its password is reset.
 */
export async function updateUser(
  id: number,
  input: { name?: string; email?: string; role?: Role; isActive?: boolean; password?: string },
  auth: AuthContext,
  ip: string | null,
) {
  const current = await fetchUser(id);
  if (!current) throw new ApiError(404, "User not found");

  const willBeAdmin = (input.role ?? current.role) === "admin";
  const willBeActive = input.isActive ?? Boolean(current.is_active);
  const losesAdmin = current.role === "admin" && current.is_active && !(willBeAdmin && willBeActive);
  if (losesAdmin && (await countOtherActiveAdmins(id)) === 0) {
    throw new ApiError(409, "At least one active administrator must remain. Promote another administrator first.");
  }

  if (input.email && input.email !== current.email) await assertEmailFree(input.email, id);

  const sets: string[] = [];
  const params: unknown[] = [];
  if (input.name !== undefined) {
    sets.push("name = ?");
    params.push(input.name);
  }
  if (input.email !== undefined) {
    sets.push("email = ?");
    params.push(input.email);
  }
  if (input.role !== undefined) {
    sets.push("role = ?");
    params.push(input.role);
  }
  if (input.isActive !== undefined) {
    sets.push("is_active = ?");
    params.push(input.isActive ? 1 : 0);
  }
  if (input.password !== undefined) {
    sets.push("password_hash = ?, password_changed_at = UTC_TIMESTAMP()");
    params.push(await hashPassword(input.password));
  }
  if (sets.length) {
    await db.query(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`, [...params, id]);
  }

  if (input.isActive === false || input.password !== undefined) {
    await revokeUserSessions(id);
  }

  const changes = Object.keys(input).filter((k) => k !== "password");
  if (input.password !== undefined) changes.push("password (sessions revoked)");
  await logActivity({ userId: auth.user.id, action: "user.updated", entityType: "user", entityId: id, summary: `Updated account: ${changes.join(", ") || "no fields"}`, ipAddress: ip });

  return mapUser((await fetchUser(id)) as RowDataPacket);
}

/** Active users who can be chosen as a post author. Only id and name: no email or role. */
export async function listAuthors(): Promise<{ id: number; name: string }[]> {
  const [rows] = await db.query<RowDataPacket[]>("SELECT id, name FROM users WHERE is_active = 1 ORDER BY name LIMIT 500");
  return rows.map((r) => ({ id: Number(r.id), name: String(r.name) }));
}
