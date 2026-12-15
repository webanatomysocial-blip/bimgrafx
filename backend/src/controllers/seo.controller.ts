import type { Request, Response } from "express";
import type { z } from "zod";
import { valid } from "../middleware/validate.middleware";
import {
  getAdminPage,
  getPublicPage,
  listAdminPages,
  listPublicPages,
  resetAdminPage,
  syncAdminPages,
  updateAdminPage,
} from "../services/page-seo.service";
import { sendSuccess } from "../utils/http";
import { pageKeyParams, resetSeoPageQuery, updateSeoPageSchema } from "../validators/seo.validator";
import { requestMeta } from "./auth.controller";

const pageKey = (req: Request) => valid<z.infer<typeof pageKeyParams>>(req, "params").pageKey;

export async function listAdminSeoHandler(_req: Request, res: Response) {
  sendSuccess(res, await listAdminPages(), "SEO pages");
}

export async function syncAdminSeoPagesHandler(req: Request, res: Response) {
  sendSuccess(res, await syncAdminPages(req.auth!, requestMeta(req).ip), "Static pages synced");
}

export async function getAdminSeoHandler(req: Request, res: Response) {
  sendSuccess(res, await getAdminPage(pageKey(req)), "SEO page");
}

export async function updateAdminSeoHandler(req: Request, res: Response) {
  const page = await updateAdminPage(pageKey(req), valid<z.infer<typeof updateSeoPageSchema>>(req, "body"), req.auth!, requestMeta(req).ip);
  sendSuccess(res, page, "SEO settings saved");
}

export async function resetAdminSeoHandler(req: Request, res: Response) {
  const query = valid<z.infer<typeof resetSeoPageQuery>>(req, "query");
  const page = await resetAdminPage(pageKey(req), query.expectedVersion, req.auth!, requestMeta(req).ip);
  sendSuccess(res, page, "SEO settings reset to defaults");
}

export async function getPublicSeoHandler(req: Request, res: Response) {
  sendSuccess(res, await getPublicPage(pageKey(req)), "Page SEO");
}

export async function listPublicSeoHandler(_req: Request, res: Response) {
  sendSuccess(res, await listPublicPages(), "Static pages");
}
