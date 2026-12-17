import "dotenv/config";
import path from "node:path";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  FRONTEND_URL: z.url().default("http://localhost:3000"),
  // Number of reverse proxies in front of the API (0 = connected directly). Forwarded IP headers are only read through them.
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),

  DB_HOST: z.string().min(1).default("localhost"),
  DB_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().default(""),
  // Local socket (preferred) or TLS CA file for the database connection. See db-connection.ts.
  DB_SOCKET_PATH: z.string().min(1).optional(),
  DB_SSL_CA_PATH: z.string().min(1).optional(),

  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_EXPIRES_IN: z.string().min(2).default("1d"),
  LOGIN_RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(10),
  // Public read API (blogs, projects, services, settings), per client IP per minute. Keep above the public site's cache-miss rate.
  PUBLIC_API_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(10).max(100000).default(3000),
  // Admin and auth API, per client IP per minute.
  ADMIN_API_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(10).max(100000).default(600),
  // Canonical origin of the public website. Required before any SEO canonical override is accepted; canonicals must stay on this origin.
  PUBLIC_SITE_URL: z.url().optional(),
  // Public website revalidation. Both must be set together, or neither.
  FRONTEND_REVALIDATE_URL: z.url().optional(),
  REVALIDATE_SECRET: z.string().min(32, "REVALIDATE_SECRET must be at least 32 characters").optional(),

  UPLOAD_DIR: z.string().min(1).default("../storage/uploads"),
  MAX_IMAGE_SIZE_MB: z.coerce.number().positive().max(100).default(20),
  MAX_DOCUMENT_SIZE_MB: z.coerce.number().positive().max(200).default(30),
  MAX_VIDEO_SIZE_MB: z.coerce.number().positive().max(1024).default(100),
  IMAGE_QUALITY: z.coerce.number().int().min(1).max(100).default(85),
  MAX_IMAGE_WIDTH: z.coerce.number().int().min(320).max(8000).default(2400),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid environment configuration: ${details}`);
}

if (Boolean(parsed.data.FRONTEND_REVALIDATE_URL) !== Boolean(parsed.data.REVALIDATE_SECRET)) {
  throw new Error("Invalid environment configuration: set both FRONTEND_REVALIDATE_URL and REVALIDATE_SECRET, or neither");
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === "production";

/** backend/ directory (works from src/ under tsx and from dist/ when compiled). */
export const backendRoot = path.resolve(__dirname, "..", "..");
export const uploadRoot = path.resolve(backendRoot, env.UPLOAD_DIR);

export const mediaFolders = {
  blog: "blogs",
  portfolio: "portfolio",
  thumbnail: "thumbnails",
  document: "documents",
  video: "videos",
  original: "originals",
} as const;

/** Only these folders are served publicly. Documents, videos and originals are private. */
