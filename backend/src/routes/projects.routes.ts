import { Router } from "express";
import * as projects from "../controllers/projects.controller";
import { requireBulkPermission, requirePermission, requirePublishWhenPublishing } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { bulkBody, idParams, relatedQuery, slugParams } from "../validators/common";
import { createProjectSchema, projectListQuery, publicProjectListQuery, reorderProjectsBody, updateProjectSchema } from "../validators/projects.validator";

/** Public: published, non-future projects only. */
export const publicProjectRoutes = Router();
publicProjectRoutes.get("/categories", projects.categoriesPublic);
publicProjectRoutes.get("/filters", projects.filtersPublic);
publicProjectRoutes.get("/", validate(publicProjectListQuery, "query"), projects.listPublic);
publicProjectRoutes.get("/:slug/related", validate(slugParams, "params"), validate(relatedQuery, "query"), projects.relatedPublic);
publicProjectRoutes.head("/:slug", validate(slugParams, "params"), projects.existsPublic);
publicProjectRoutes.get("/:slug", validate(slugParams, "params"), projects.getPublic);

export const adminProjectRoutes = Router();
adminProjectRoutes.get("/", requirePermission("content:read"), validate(projectListQuery, "query"), projects.listAdmin);
adminProjectRoutes.post("/", requirePermission("content:write"), validate(createProjectSchema, "body"), requirePublishWhenPublishing, projects.create);
adminProjectRoutes.post("/bulk", requirePermission("content:write"), validate(bulkBody, "body"), requireBulkPermission, projects.bulk);
// Must be registered before PATCH /:id so "order" is not parsed as an id.
adminProjectRoutes.patch("/order", requirePermission("content:write"), validate(reorderProjectsBody, "body"), projects.reorder);
adminProjectRoutes.get("/:id", requirePermission("content:read"), validate(idParams, "params"), projects.getAdmin);
adminProjectRoutes.patch(
  "/:id",
  requirePermission("content:write"),
  validate(idParams, "params"),
  validate(updateProjectSchema, "body"),
  requirePublishWhenPublishing,
  projects.update,
);
adminProjectRoutes.post("/:id/duplicate", requirePermission("content:write"), validate(idParams, "params"), projects.duplicate);
adminProjectRoutes.delete("/:id", requirePermission("content:delete"), validate(idParams, "params"), projects.remove);
