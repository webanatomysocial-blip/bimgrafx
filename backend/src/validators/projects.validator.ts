import { z } from "zod";
import { contentStatus, idList, nullableDate, nullableId, orderSchema, pageQuery, positiveId, requiredText, seoFields, slugField, text } from "./common";

const nullableYear = z.preprocess(
  (v) => (v === "" || v === undefined ? null : v),
  z.coerce.number().int().min(1900).max(2100).nullable(),
);

export const galleryItem = z.object({
  mediaId: positiveId,
  caption: text(255),
});

// Fields carry no defaults: PATCH must leave omitted fields untouched.
const projectFields = {
  title: requiredText(3, 255),
  slug: slugField,
  excerpt: text(1000),
  description: z.string().max(2_000_000),
  clientName: text(255),
  location: text(255),
  country: text(100),
  projectYear: nullableYear,
  projectArea: text(100),
  coverImageId: nullableId,
  categoryId: nullableId,
  serviceIds: idList,
  gallery: z.array(galleryItem).max(200),
  status: contentStatus,
  isFeatured: z.boolean(),
  displayOrder: z.coerce.number().int().min(-100000).max(100000),
  publishedAt: nullableDate,
  ...seoFields,
};

export const createProjectSchema = z.object({
  ...projectFields,
  description: projectFields.description.default(""),
  serviceIds: projectFields.serviceIds.default([]),
  gallery: projectFields.gallery.default([]),
  status: projectFields.status.default("draft"),
  isFeatured: projectFields.isFeatured.default(false),
  displayOrder: projectFields.displayOrder.default(0),
});

export const updateProjectSchema = z
  .object({
    ...projectFields,
    expectedVersion: z.coerce.number().int().positive().optional(),
    /** Must be true to move published content to draft or archived. */
    confirmUnpublish: z.boolean().optional(),
  })
  .partial();

export const projectListQuery = pageQuery.extend({
  q: z.string().trim().max(120).optional(),
  status: z.enum(["draft", "published", "archived", "all"]).default("all"),
  categoryId: z.coerce.number().int().positive().optional(),
  country: z.string().trim().max(100).optional(),
  year: z.coerce.number().int().min(1900).max(2100).optional(),
  serviceId: z.coerce.number().int().positive().optional(),
  featured: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  sort: z.enum(["display_order", "updated_at", "published_at", "created_at", "title"]).default("display_order"),
  order: orderSchema.default("asc"),
});

export const publicProjectListQuery = pageQuery.extend({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(191).optional(),
  country: z.string().trim().max(100).optional(),
  year: z.coerce.number().int().min(1900).max(2100).optional(),
  service: z.string().trim().max(191).optional(),
  featured: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  sort: z.enum(["display_order", "published_at", "title"]).default("display_order"),
  order: orderSchema.default("asc"),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type ProjectListQuery = z.infer<typeof projectListQuery>;
export type PublicProjectListQuery = z.infer<typeof publicProjectListQuery>;

export const reorderProjectsBody = z.object({ ids: z.array(positiveId).min(1).max(100) });
