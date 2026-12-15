import type { Request, Response } from "express";
import type { z } from "zod";
import { valid } from "../middleware/validate.middleware";
import { listActivity } from "../services/activity.service";
import { getDashboardStats } from "../services/dashboard.service";
import { getAdminSettings, getPublicSettings, updateSettings } from "../services/settings.service";
import { createUser, listAuthors, listUsers, updateUser } from "../services/users.service";
import { sendPaginated, sendSuccess } from "../utils/http";
import { idParams } from "../validators/common";
import { activityQuery, createUserSchema, settingsSchema, updateUserSchema, userListQuery } from "../validators/admin.validator";
import { requestMeta } from "./auth.controller";

const id = (req: Request) => valid<z.infer<typeof idParams>>(req, "params").id;

export async function dashboardStats(_req: Request, res: Response) {
  sendSuccess(res, await getDashboardStats(), "Dashboard statistics");
}

export async function listUsersHandler(req: Request, res: Response) {
  const result = await listUsers(valid<z.infer<typeof userListQuery>>(req, "query"));
  sendPaginated(res, result.items, result.pagination);
}

export async function createUserHandler(req: Request, res: Response) {
  const user = await createUser(valid<z.infer<typeof createUserSchema>>(req, "body"), req.auth!, requestMeta(req).ip);
  sendSuccess(res, user, "User created", 201);
}

export async function updateUserHandler(req: Request, res: Response) {
  const user = await updateUser(id(req), valid<z.infer<typeof updateUserSchema>>(req, "body"), req.auth!, requestMeta(req).ip);
  sendSuccess(res, user, "User updated");
}

export async function getAdminSettingsHandler(_req: Request, res: Response) {
  sendSuccess(res, await getAdminSettings(), "Settings");
}

export async function updateSettingsHandler(req: Request, res: Response) {
  const settings = await updateSettings(valid<z.infer<typeof settingsSchema>>(req, "body"), req.auth!, requestMeta(req).ip);
  sendSuccess(res, settings, "Settings saved");
}

export async function getPublicSettingsHandler(_req: Request, res: Response) {
  sendSuccess(res, await getPublicSettings(), "Site settings");
}

export async function activityHandler(req: Request, res: Response) {
  const result = await listActivity(valid<z.infer<typeof activityQuery>>(req, "query"));
  sendPaginated(res, result.items, result.pagination);
}

export async function listAuthorsHandler(_req: Request, res: Response) {
  sendSuccess(res, await listAuthors(), "Authors");
}
