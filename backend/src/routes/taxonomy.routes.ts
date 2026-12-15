import { Router } from "express";
import { taxonomyHandlers } from "../controllers/taxonomy.controller";
import type { Permission } from "../config/permissions";
import { requirePermission } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { idParams } from "../validators/common";
import { reassignQuery, taxonomyBody, taxonomyListQuery, taxonomyUpdate } from "../validators/admin.validator";
import type { TaxonomyKind } from "../services/taxonomy.service";

/** Admin CRUD router for one taxonomy kind. Writes and deletes are permission-checked per kind. */
export function taxonomyAdminRouter(type: TaxonomyKind, writePermission: Permission, deletePermission: Permission) {
  const h = taxonomyHandlers(type);
  const router = Router();
  router.get("/", requirePermission("content:read"), validate(taxonomyListQuery, "query"), h.list);
  router.post("/", requirePermission(writePermission), validate(taxonomyBody, "body"), h.create);
  router.patch("/:id", requirePermission(writePermission), validate(idParams, "params"), validate(taxonomyUpdate, "body"), h.update);
  router.delete(
    "/:id",
    requirePermission(deletePermission),
    validate(idParams, "params"),
    validate(reassignQuery, "query"),
    h.remove,
  );
  return router;
}
