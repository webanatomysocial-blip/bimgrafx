import { Router } from "express";
import * as blogs from "../controllers/blogs.controller";
import { requireBulkPermission, requirePermission, requirePublishWhenPublishing } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { bulkBody, idParams, relatedQuery, slugParams } from "../validators/common";
import { blogListQuery, createBlogSchema, publicBlogListQuery, updateBlogSchema } from "../validators/blogs.validator";

/** Public: published blogs only. Static routes are registered before /:slug. */
export const publicBlogRoutes = Router();
publicBlogRoutes.get("/categories", blogs.categoriesPublic);
publicBlogRoutes.get("/", validate(publicBlogListQuery, "query"), blogs.listPublic);
publicBlogRoutes.get("/:slug/related", validate(slugParams, "params"), validate(relatedQuery, "query"), blogs.relatedPublic);
publicBlogRoutes.head("/:slug", validate(slugParams, "params"), blogs.existsPublic);
publicBlogRoutes.get("/:slug", validate(slugParams, "params"), blogs.getPublic);

/** Admin (mounted under /api/admin/blogs after requireAuth + requireCsrf). */
export const adminBlogRoutes = Router();
adminBlogRoutes.get("/", requirePermission("content:read"), validate(blogListQuery, "query"), blogs.listAdmin);
adminBlogRoutes.post("/", requirePermission("content:write"), validate(createBlogSchema, "body"), requirePublishWhenPublishing, blogs.create);
adminBlogRoutes.post("/bulk", requirePermission("content:write"), validate(bulkBody, "body"), requireBulkPermission, blogs.bulk);
adminBlogRoutes.get("/:id", requirePermission("content:read"), validate(idParams, "params"), blogs.getAdmin);
adminBlogRoutes.patch(
  "/:id",
  requirePermission("content:write"),
  validate(idParams, "params"),
  validate(updateBlogSchema, "body"),
  requirePublishWhenPublishing,
  blogs.update,
);
adminBlogRoutes.post("/:id/duplicate", requirePermission("content:write"), validate(idParams, "params"), blogs.duplicate);
adminBlogRoutes.delete("/:id", requirePermission("content:delete"), validate(idParams, "params"), blogs.remove);
