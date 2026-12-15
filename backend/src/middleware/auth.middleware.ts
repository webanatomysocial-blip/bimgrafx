import { timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env, isProduction } from "../config/env";
import type { Permission } from "../config/permissions";
import { hasPermission } from "../config/permissions";
import { resolveSession } from "../services/auth.service";
import { ApiError } from "../utils/http";

export const SESSION_COOKIE = "bgx_session";
const CSRF_HEADER = "x-csrf-token";
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export const sessionCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  // Same-origin API calls go through the Next.js proxy, so Strict is safe and blocks cross-site sends.
  sameSite: "strict" as const,
  path: "/",
};

/** Rejects state-changing requests that come from another site. */
export function originGuard(req: Request, _res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method)) return next();

  const origin = req.headers.origin;
  const fetchSite = req.headers["sec-fetch-site"];
  if ((origin && origin !== env.FRONTEND_URL) || fetchSite === "cross-site") {
    return next(new ApiError(403, "Cross-site request blocked"));
  }
  next();
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
  if (!token) return next(new ApiError(401, "Authentication required"));

  const auth = await resolveSession(token);
  if (!auth) {
    res.clearCookie(SESSION_COOKIE, sessionCookieOptions);
    return next(new ApiError(401, "Your session has expired. Please sign in again."));
  }

  req.auth = auth;
  next();
}

/** Double-submit style token: the header must match the token issued with the session. */
export function requireCsrf(req: Request, _res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method)) return next();

  const sent = req.headers[CSRF_HEADER];
  const expected = req.auth?.csrfToken;
  if (typeof sent !== "string" || !expected || sent.length !== expected.length) {
    return next(new ApiError(403, "Invalid or missing CSRF token"));
  }
  if (!timingSafeEqual(Buffer.from(sent), Buffer.from(expected))) {
    return next(new ApiError(403, "Invalid or missing CSRF token"));
  }
  next();
}

export function requirePermission(permission: Permission) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const role = req.auth?.user.role;
    if (!role) return next(new ApiError(401, "Authentication required"));
    if (!hasPermission(role, permission)) {
      return next(new ApiError(403, "You do not have permission to perform this action"));
    }
    next();
  };
}

/** Publishing needs content:publish on top of content:write. Runs after validate(body). */
export function requirePublishWhenPublishing(req: Request, res: Response, next: NextFunction) {
  const body = req.validated?.body as { status?: string } | undefined;
  if (body?.status === "published") return requirePermission("content:publish")(req, res, next);
  next();
}

/** Bulk actions pick their permission from the requested action. Runs after validate(body). */
export function requireBulkPermission(req: Request, res: Response, next: NextFunction) {
  const action = (req.validated?.body as { action?: string } | undefined)?.action;
  const permission: Permission =
    action === "delete" ? "content:delete" : action === "publish" || action === "unpublish" || action === "archive" ? "content:publish" : "content:write";
  return requirePermission(permission)(req, res, next);
}
