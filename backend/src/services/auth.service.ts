import { randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { RowDataPacket } from "mysql2";
import { db } from "../config/database";
import { env } from "../config/env";
import { ROLE_PERMISSIONS, type Role } from "../config/permissions";
import type { AuthContext, AuthUser } from "../models";
import { ApiError } from "../utils/http";
import { logActivity } from "./activity.service";

const BCRYPT_ROUNDS = 12;

export interface RequestMeta {
  ip: string | null;
  userAgent: string | null;
}

let dummyHash: string | null = null;
/** Used when the email is unknown, so response time does not reveal which accounts exist. */
function getDummyHash() {
  dummyHash ??= bcrypt.hashSync("timing-equalizer-not-a-password", BCRYPT_ROUNDS);
  return dummyHash;
}

function toAuthContext(row: RowDataPacket, sessionId: string, csrfToken: string): AuthContext {
  const role = row.role as Role;
  const user: AuthUser = { id: Number(row.id), name: row.name, email: row.email, role };
  return { sessionId, csrfToken, user, permissions: [...ROLE_PERMISSIONS[role]] };
}

function signSessionToken(sessionId: string, userId: number) {
  const token = jwt.sign({ sid: sessionId }, env.JWT_SECRET, {
    subject: String(userId),
    algorithm: "HS256",
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
  const decoded = jwt.decode(token) as jwt.JwtPayload;
  return { token, expiresAt: new Date((decoded.exp ?? 0) * 1000) };
}

export async function login(email: string, password: string, meta: RequestMeta) {
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1",
    [email],
  );
  const row = rows[0];
  const passwordOk = await bcrypt.compare(password, row ? String(row.password_hash) : getDummyHash());

  if (!row || !passwordOk || !row.is_active) {
    await logActivity({ userId: null, action: "auth.login_failed", summary: "Failed login attempt", ipAddress: meta.ip });
    throw new ApiError(401, "Invalid email or password");
  }

  const sessionId = randomUUID();
  const csrfToken = randomBytes(32).toString("hex");
  const { token, expiresAt } = signSessionToken(sessionId, Number(row.id));

  await db.query(
    `INSERT INTO user_sessions (id, user_id, csrf_token, ip_address, user_agent, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [sessionId, row.id, csrfToken, meta.ip, meta.userAgent?.slice(0, 255) ?? null, expiresAt],
  );
  await db.query("UPDATE users SET last_login_at = UTC_TIMESTAMP() WHERE id = ?", [row.id]);
  await logActivity({ userId: Number(row.id), action: "auth.login", summary: "Signed in", ipAddress: meta.ip });

  const auth = toAuthContext(row, sessionId, csrfToken);
  return { token, expiresAt, auth };
}

/** Verifies the JWT and that its session is still active. Returns null when access must be refused. */
export async function resolveSession(token: string): Promise<AuthContext | null> {
  let payload: jwt.JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] }) as jwt.JwtPayload;
  } catch {
    return null;
  }

  const sessionId = payload.sid;
  const userId = Number(payload.sub);
  if (typeof sessionId !== "string" || !Number.isInteger(userId)) return null;

  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT s.csrf_token, u.id, u.name, u.email, u.role, u.is_active
       FROM user_sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.id = ? AND s.user_id = ?
        AND s.revoked_at IS NULL AND s.expires_at > UTC_TIMESTAMP()
      LIMIT 1`,
    [sessionId, userId],
  );
  const row = rows[0];
  if (!row || !row.is_active) return null;

  return toAuthContext(row, sessionId, String(row.csrf_token));
}

export async function logout(auth: AuthContext, meta: RequestMeta) {
  await db.query("UPDATE user_sessions SET revoked_at = UTC_TIMESTAMP() WHERE id = ?", [auth.sessionId]);
  await logActivity({ userId: auth.user.id, action: "auth.logout", summary: "Signed out", ipAddress: meta.ip });
}

/** Revokes every active session for a user, optionally keeping one (the current session). */
export async function revokeUserSessions(userId: number, keepSessionId?: string) {
  await db.query(
    `UPDATE user_sessions SET revoked_at = UTC_TIMESTAMP()
      WHERE user_id = ? AND revoked_at IS NULL AND id <> ?`,
    [userId, keepSessionId ?? ""],
  );
}

export async function getCurrentUser(userId: number) {
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT id, name, email, role, is_active, last_login_at FROM users WHERE id = ?",
    [userId],
  );
  return rows[0] ?? null;
}

export async function updateProfile(auth: AuthContext, input: { name?: string; email?: string }, meta: RequestMeta) {
  if (input.email && input.email !== auth.user.email) {
    const [taken] = await db.query<RowDataPacket[]>(
      "SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1",
      [input.email, auth.user.id],
    );
    if (taken.length) {
      throw new ApiError(409, "This email address is already in use", [{ field: "email", message: "Email already in use" }]);
    }
  }

  await db.query("UPDATE users SET name = COALESCE(?, name), email = COALESCE(?, email) WHERE id = ?", [
    input.name ?? null,
    input.email ?? null,
    auth.user.id,
  ]);
  await logActivity({ userId: auth.user.id, action: "auth.profile_updated", summary: "Profile updated", ipAddress: meta.ip });
  return getCurrentUser(auth.user.id);
}

export async function changePassword(
  auth: AuthContext,
  input: { currentPassword: string; newPassword: string },
  meta: RequestMeta,
) {
  const [rows] = await db.query<RowDataPacket[]>("SELECT password_hash FROM users WHERE id = ?", [auth.user.id]);
  const ok = await bcrypt.compare(input.currentPassword, String(rows[0]?.password_hash ?? ""));
  if (!ok) {
    throw new ApiError(422, "Validation failed", [{ field: "currentPassword", message: "Current password is incorrect" }]);
  }

  const hash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);
  await db.query("UPDATE users SET password_hash = ?, password_changed_at = UTC_TIMESTAMP() WHERE id = ?", [
    hash,
    auth.user.id,
  ]);
  // Other devices are signed out; this session continues.
  await revokeUserSessions(auth.user.id, auth.sessionId);
  await logActivity({ userId: auth.user.id, action: "auth.password_changed", summary: "Password changed", ipAddress: meta.ip });
}

export function hashPassword(password: string) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}
