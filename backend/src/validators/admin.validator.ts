import { z } from "zod";
import { absoluteUrl, nullableId, pageQuery, positiveId, requiredText, text, slugField, orderSchema } from "./common";

// ---------- Users ----------

const passwordField = z
  .string()
  .min(12, "Use at least 12 characters")
  .max(72, "Use at most 72 characters")
  .refine((v) => Buffer.byteLength(v) <= 72, "Use at most 72 bytes");

export const createUserSchema = z.object({
  name: requiredText(2, 150),
  email: z.email().max(191).transform((v) => v.toLowerCase().trim()),
  role: z.enum(["admin", "editor"]).default("editor"),
  password: passwordField,
});

export const updateUserSchema = z
  .object({
    name: requiredText(2, 150),
    email: z.email().max(191).transform((v) => v.toLowerCase().trim()),
    role: z.enum(["admin", "editor"]),
    isActive: z.boolean(),
    password: passwordField,
  })
  .partial();

export const userListQuery = pageQuery.extend({
  q: z.string().trim().max(120).optional(),
  role: z.enum(["admin", "editor"]).optional(),
  active: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
});

// ---------- Settings ----------

const socialLink = z.object({
  label: requiredText(1, 50),
  url: z.string().trim().max(500).refine((v) => /^https?:\/\//i.test(v), "Must be an http(s) URL"),
});

const verificationToken = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? null : typeof v === "string" ? v.trim() : v),
  z
    .string()
    .regex(/^[A-Za-z0-9_-]{8,128}$/, "Use the verification code only, without the surrounding meta tag")
    .nullish(),
);

export const settingsSchema = z
  .object({
    siteName: text(150),
    siteDescription: text(500),
    contactEmail: z.email().max(191).nullish().transform((v) => (v ? v : null)),
    contactPhone: text(50),
    officeAddress: text(500),
    socialLinks: z.array(socialLink).max(10),
    defaultSeoTitle: text(255),
    defaultSeoDescription: text(320),
    defaultSocialImageId: nullableId,
    defaultLogoId: nullableId,
    // Verification tokens are public by design (they sit in the page head). Only token characters are accepted.
    googleSiteVerification: verificationToken,
    bingSiteVerification: verificationToken,
    blogPageSize: z.coerce.number().int().min(3).max(50),
    portfolioPageSize: z.coerce.number().int().min(3).max(50),
  })
  .partial();

// ---------- Taxonomy (categories, tags, services) ----------

export const taxonomyBody = z.object({
  name: requiredText(1, 150),
  slug: slugField,
  displayOrder: z.coerce.number().int().min(0).max(100000).optional(),
});

export const taxonomyUpdate = taxonomyBody.partial();

export const taxonomyListQuery = pageQuery.extend({
  q: z.string().trim().max(120).optional(),
});

export const reassignQuery = z.object({
  reassignTo: positiveId.optional(),
});

// ---------- Dashboard / activity ----------

export const activityQuery = pageQuery.extend({
  action: z.string().trim().max(80).optional(),
  entityType: z.string().trim().max(40).optional(),
});

// ---------- Media ----------

export const mediaListQuery = pageQuery.extend({
  q: z.string().trim().max(120).optional(),
  type: z.enum(["image", "document", "video", "all"]).default("all"),
  sort: z.enum(["created_at", "file_size", "original_name"]).default("created_at"),
  order: orderSchema.default("desc"),
});

export const mediaUpdateSchema = z.object({
  altText: text(255),
  originalName: requiredText(1, 255).optional(),
});

export const mediaUploadQuery = z.object({
  purpose: z.enum(["blog", "portfolio", "document", "video"]),
});

export const mediaVariantQuery = z.object({
  variant: z.enum(["default", "original"]).default("default"),
});

export const absoluteUrlField = absoluteUrl;
export const slugFieldValidator = slugField;
