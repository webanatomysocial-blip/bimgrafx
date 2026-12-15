import { z } from "zod";
import { contentStatus, idList, nullableDate, nullableId, orderSchema, pageQuery, requiredText, seoFields, slugField, text } from "./common";

// Fields carry no defaults here: PATCH must leave omitted fields untouched.
const blogFields = {
  title: requiredText(3, 255),
  slug: slugField,
  excerpt: text(1000),
  content: z.string().max(2_000_000),
  featuredImageId: nullableId,
  categoryId: nullableId,
  authorId: nullableId,
  tagIds: idList,
  status: contentStatus,
  isFeatured: z.boolean(),
  publishedAt: nullableDate,
  ...seoFields,
};

export const createBlogSchema = z.object({
  ...blogFields,
  content: blogFields.content.default(""),
  tagIds: blogFields.tagIds.default([]),
  status: blogFields.status.default("draft"),
  isFeatured: blogFields.isFeatured.default(false),
});

/** expectedVersion (the version the editor loaded) guards against overwriting a newer save from another session. */
export const updateBlogSchema = z
  .object({
    ...blogFields,
    expectedVersion: z.coerce.number().int().positive().optional(),
    /** Must be true to move published content to draft or archived. */
    confirmUnpublish: z.boolean().optional(),
  })
  .partial();

export const blogListQuery = pageQuery.extend({
  q: z.string().trim().max(120).optional(),
  status: z.enum(["draft", "published", "archived", "all"]).default("all"),
  categoryId: z.coerce.number().int().positive().optional(),
  sort: z.enum(["updated_at", "published_at", "created_at", "title"]).default("updated_at"),
  order: orderSchema.default("desc"),
});

export const publicBlogListQuery = pageQuery.extend({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(191).optional(),
  tag: z.string().trim().max(191).optional(),
  featured: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  sort: z.enum(["published_at", "title"]).default("published_at"),
  order: orderSchema.default("desc"),
});

export type CreateBlogInput = z.infer<typeof createBlogSchema>;
export type UpdateBlogInput = z.infer<typeof updateBlogSchema>;
export type BlogListQuery = z.infer<typeof blogListQuery>;
export type PublicBlogListQuery = z.infer<typeof publicBlogListQuery>;
