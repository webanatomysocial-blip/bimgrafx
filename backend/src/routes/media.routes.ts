import { Router } from "express";
import * as media from "../controllers/media.controller";
import { requirePermission } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { uploadFiles } from "../middleware/upload.middleware";
import { idParams } from "../validators/common";
import { mediaListQuery, mediaUpdateSchema, mediaUploadQuery, mediaVariantQuery } from "../validators/admin.validator";

export const adminMediaRoutes = Router();

adminMediaRoutes.get("/", requirePermission("content:read"), validate(mediaListQuery, "query"), media.list);
adminMediaRoutes.post(
  "/upload",
  requirePermission("media:upload"),
  validate(mediaUploadQuery, "query"),
  uploadFiles,
  media.upload,
);
adminMediaRoutes.get("/:id", requirePermission("content:read"), validate(idParams, "params"), media.getOne);
adminMediaRoutes.get(
  "/:id/file",
  requirePermission("content:read"),
  validate(idParams, "params"),
  validate(mediaVariantQuery, "query"),
  media.file,
);
adminMediaRoutes.patch("/:id", requirePermission("media:upload"), validate(idParams, "params"), validate(mediaUpdateSchema, "body"), media.update);
adminMediaRoutes.delete("/:id", requirePermission("media:delete"), validate(idParams, "params"), media.remove);
