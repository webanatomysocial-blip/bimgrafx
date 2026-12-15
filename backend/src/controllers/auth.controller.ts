import type { Request, Response } from "express";
import { SESSION_COOKIE, sessionCookieOptions } from "../middleware/auth.middleware";
import * as auth from "../services/auth.service";
import { sendSuccess } from "../utils/http";
import { valid } from "../middleware/validate.middleware";
import type { z } from "zod";
import type { loginSchema, passwordSchema, profileSchema } from "../validators/auth.validator";

export function requestMeta(req: Request) {
  return { ip: req.ip ?? null, userAgent: req.get("user-agent") ?? null };
}

function userDto(user: { id: number; name: string; email: string; role: string }) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function login(req: Request, res: Response) {
  const body = valid<z.infer<typeof loginSchema>>(req, "body");
  const result = await auth.login(body.email, body.password, requestMeta(req));
  res.cookie(SESSION_COOKIE, result.token, {
    ...sessionCookieOptions,
    expires: result.expiresAt,
  });
  sendSuccess(res, {
    user: userDto(result.auth.user),
    permissions: result.auth.permissions,
    csrfToken: result.auth.csrfToken,
    expiresAt: result.expiresAt.toISOString(),
  }, "Signed in successfully");
}

export async function logout(req: Request, res: Response) {
  await auth.logout(req.auth!, requestMeta(req));
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions);
  sendSuccess(res, null, "Signed out successfully");
}

export async function me(req: Request, res: Response) {
  const current = req.auth!;
  sendSuccess(res, {
    user: userDto(current.user),
    permissions: current.permissions,
    csrfToken: current.csrfToken,
  }, "Current user");
}

export async function updateProfile(req: Request, res: Response) {
  const body = valid<z.infer<typeof profileSchema>>(req, "body");
  const row = await auth.updateProfile(req.auth!, body, requestMeta(req));
  sendSuccess(res, userDto({ id: Number(row!.id), name: row!.name, email: row!.email, role: row!.role }), "Profile updated");
}

export async function changePassword(req: Request, res: Response) {
  const body = valid<z.infer<typeof passwordSchema>>(req, "body");
  await auth.changePassword(req.auth!, body, requestMeta(req));
  sendSuccess(res, null, "Password changed. Other devices have been signed out.");
}
