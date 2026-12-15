import { rateLimit } from "express-rate-limit";
import type { Request } from "express";
import { env } from "../config/env";

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const ONE_MINUTE = 60 * 1000;

/** Public read-only routes. Mounted under /api, so req.path has no /api prefix. */
export const PUBLIC_READ_PATHS = ["/blogs", "/projects", "/services", "/settings", "/seo"];

export function isPublicRead(req: Request): boolean {
  return req.method === "GET" && PUBLIC_READ_PATHS.some((prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`));
}

/** Login brute-force protection. Counts every attempt, successful or not. Always strict. */
export const loginRateLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: env.LOGIN_RATE_LIMIT_MAX,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many login attempts. Please try again later." },
});

/**
 * Public reads. Next.js server-side requests share the server's IP, so this limit is generous and set by
 * PUBLIC_API_RATE_LIMIT_PER_MINUTE. Caching on the public site means most visitors never reach this limit.
 */
export const publicReadRateLimiter = rateLimit({
  windowMs: ONE_MINUTE,
  limit: env.PUBLIC_API_RATE_LIMIT_PER_MINUTE,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: (req) => !isPublicRead(req),
  message: { success: false, message: "Too many requests. Please slow down." },
});

/** Admin, auth and every other API route, including all write endpoints. Public reads are counted separately. */
export const adminApiRateLimiter = rateLimit({
  windowMs: ONE_MINUTE,
  limit: env.ADMIN_API_RATE_LIMIT_PER_MINUTE,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: (req) => isPublicRead(req),
  message: { success: false, message: "Too many requests. Please slow down." },
});
