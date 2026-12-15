import type { RowDataPacket } from "mysql2";
import { db } from "../config/database";
import { ApiError } from "./http";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(input: string): string {
  const slug = input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
  return slug || "item";
}

export type SlugTable = "blogs" | "projects" | "blog_categories" | "project_categories" | "tags" | "services";

export async function isSlugTaken(table: SlugTable, slug: string, excludeId?: number): Promise<boolean> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT id FROM ${table} WHERE slug = ? AND id <> ? LIMIT 1`,
    [slug, excludeId ?? 0],
  );
  return rows.length > 0;
}

/** Returns the base slug, or "base-2", "base-3"... for auto-generated slugs. */
export async function uniqueSlug(table: SlugTable, base: string, excludeId?: number): Promise<string> {
  for (let i = 1; i <= 100; i += 1) {
    const candidate = i === 1 ? base : `${base}-${i}`;
    if (!(await isSlugTaken(table, candidate, excludeId))) return candidate;
  }
  throw new ApiError(409, "Could not generate a unique slug. Please choose one manually.");
}

/** Editable slugs must be unique: never silently change them. */
export async function assertSlugAvailable(table: SlugTable, slug: string, excludeId?: number) {
  if (await isSlugTaken(table, slug, excludeId)) {
    throw new ApiError(409, "This slug is already in use", [{ field: "slug", message: "Slug already exists" }]);
  }
}
