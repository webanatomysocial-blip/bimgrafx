import { Router } from "express";
import * as seo from "../controllers/seo.controller";
import { requirePermission } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { pageKeyParams, resetSeoPageQuery, updateSeoPageSchema } from "../validators/seo.validator";

/** Public, read-only. Planned pages return 404; the sitemap uses the list. */
export const publicSeoRoutes = Router();
publicSeoRoutes.get("/pages", seo.listPublicSeoHandler);
publicSeoRoutes.get("/pages/:pageKey", validate(pageKeyParams, "params"), seo.getPublicSeoHandler);

/** Admin (mounted under /api/admin/seo after requireAuth + requireCsrf). Only seo:manage may change SEO. */
export const adminSeoRoutes = Router();
adminSeoRoutes.get("/pages", requirePermission("seo:manage"), seo.listAdminSeoHandler);
// Before /pages/:pageKey so "sync" is not read as a page key.
adminSeoRoutes.post("/pages/sync", requirePermission("seo:manage"), seo.syncAdminSeoPagesHandler);
adminSeoRoutes.get("/pages/:pageKey", requirePermission("seo:manage"), validate(pageKeyParams, "params"), seo.getAdminSeoHandler);
adminSeoRoutes.patch(
  "/pages/:pageKey",
  requirePermission("seo:manage"),
  validate(pageKeyParams, "params"),
  validate(updateSeoPageSchema, "body"),
  seo.updateAdminSeoHandler,
);
adminSeoRoutes.delete(
  "/pages/:pageKey",
  requirePermission("seo:manage"),
  validate(pageKeyParams, "params"),
  validate(resetSeoPageQuery, "query"),
  seo.resetAdminSeoHandler,
);
