import { z } from "zod";
import { SLUG_PATTERN } from "../utils/slug";
import { toWholeSecond } from "../utils/time";

export const positiveId = z.coerce.number().int().positive();

export const idParams = z.object({ id: positiveId });
export const slugParams = z.object({
  slug: z.string().min(1).max(191).regex(SLUG_PATTERN, "Invalid slug"),
});

export const pageQuery = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const orderSchema = z.enum(["asc", "desc"]);

/** Blank strings become null; a missing field stays missing so PATCH leaves it untouched. */
const blankToNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);

export const text = (max: number) => z.preprocess(blankToNull, z.string().trim().max(max).nullish());

/** Trimmed, required text. */
export const requiredText = (min: number, max: number) => z.string().trim().min(min).max(max);

/** Optional id: empty or null means no relation. */
export const nullableId = z.preprocess(
  (v) => (v === "" || v === undefined ? null : v),
  z.coerce.number().int().positive().nullable(),
);

/** Optional ISO datetime. Empty becomes null. Stored as UTC. */
export const nullableDate = z.preprocess(
  (v) => (v === "" || v === undefined ? null : v),
  z.iso.datetime({ offset: true }).nullable().transform((v) => (v ? toWholeSecond(new Date(v)) : null)),
);

export const slugField = z.preprocess(
  blankToNull,
  z.string().trim().toLowerCase().min(1).max(191).regex(SLUG_PATTERN, "Use lowercase letters, numbers and single hyphens").nullish(),
);

export const absoluteUrl = z.preprocess(
  blankToNull,
  z
    .string()
    .trim()
    .max(500)
    .refine((v) => /^https?:\/\//i.test(v), "Must be an http(s) URL")
    .nullish(),
);

export const idList = z.array(positiveId).max(100);

export const seoFields = {
  seoTitle: text(255),
  seoDescription: text(320),
  canonicalUrl: absoluteUrl,
  ogTitle: text(255),
  ogDescription: text(320),
  socialImageId: nullableId,
};

export const contentStatus = z.enum(["draft", "published", "archived"]);

export const bulkActions = ["publish", "unpublish", "archive", "feature", "unfeature", "delete"] as const;

export const bulkBody = z.object({
  ids: z.array(positiveId).min(1).max(100),
  action: z.enum(bulkActions),
  /** Required for unpublish and archive: the client has shown the removal warning and the user confirmed. */
  confirmUnpublish: z.boolean().optional(),
});

/** Converts an optional text input to a DB value: undefined stays undefined in updates, blanks become null. */
export const dbText = (v: string | null | undefined) => (v ? v : null);

/** Optional related-items limit for detail pages. */
export const relatedQuery = z.object({
  limit: z.coerce.number().int().min(1).max(10).default(3),
});
