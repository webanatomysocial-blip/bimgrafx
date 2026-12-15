import { Router } from "express";
import * as admin from "../controllers/admin.controller";
import { requirePermission } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { idParams } from "../validators/common";
import { activityQuery, createUserSchema, settingsSchema, updateUserSchema, userListQuery } from "../validators/admin.validator";

export const adminDashboardRoutes = Router();
adminDashboardRoutes.get("/stats", requirePermission("content:read"), admin.dashboardStats);

export const adminUserRoutes = Router();
adminUserRoutes.get("/", requirePermission("users:manage"), validate(userListQuery, "query"), admin.listUsersHandler);
adminUserRoutes.post("/", requirePermission("users:manage"), validate(createUserSchema, "body"), admin.createUserHandler);
adminUserRoutes.patch(
  "/:id",
  requirePermission("users:manage"),
  validate(idParams, "params"),
  validate(updateUserSchema, "body"),
  admin.updateUserHandler,
);

export const adminSettingsRoutes = Router();
adminSettingsRoutes.get("/", requirePermission("settings:manage"), admin.getAdminSettingsHandler);
adminSettingsRoutes.patch("/", requirePermission("settings:manage"), validate(settingsSchema, "body"), admin.updateSettingsHandler);

export const adminActivityRoutes = Router();
adminActivityRoutes.get("/", requirePermission("activity:read"), validate(activityQuery, "query"), admin.activityHandler);

/** Author picker data for blog editors. Needs content:write, not users:manage. */
export const adminAuthorRoutes = Router();
adminAuthorRoutes.get("/", requirePermission("content:write"), admin.listAuthorsHandler);
