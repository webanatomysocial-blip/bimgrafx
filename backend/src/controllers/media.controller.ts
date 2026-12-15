import type { Request, Response } from "express";
import type { z } from "zod";
import { valid } from "../middleware/validate.middleware";
import * as media from "../services/media.service";
import { sendPaginated, sendSuccess } from "../utils/http";
import { idParams } from "../validators/common";
import { mediaListQuery, mediaUpdateSchema, mediaUploadQuery, mediaVariantQuery } from "../validators/admin.validator";
import { requestMeta } from "./auth.controller";

const id = (req: Request) => valid<z.infer<typeof idParams>>(req, "params").id;

export async function list(req: Request, res: Response) {
  const result = await media.listMedia(valid<z.infer<typeof mediaListQuery>>(req, "query"));
  sendPaginated(res, result.items, result.pagination);
}

export async function getOne(req: Request, res: Response) {
  sendSuccess(res, await media.getMedia(id(req)), "Media retrieved");
}

export async function upload(req: Request, res: Response) {
  const { purpose } = valid<z.infer<typeof mediaUploadQuery>>(req, "query");
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  const items = await media.uploadMedia(files, purpose, { id: req.auth!.user.id, ip: requestMeta(req).ip });
  sendSuccess(res, items, `${items.length} file(s) uploaded`, 201);
}

export async function update(req: Request, res: Response) {
  const body = valid<z.infer<typeof mediaUpdateSchema>>(req, "body");
  const item = await media.updateMedia(
    id(req),
    { altText: body.altText === undefined ? undefined : body.altText || null, originalName: body.originalName },
    { id: req.auth!.user.id, ip: requestMeta(req).ip },
  );
  sendSuccess(res, item, "Media updated");
}

export async function remove(req: Request, res: Response) {
  await media.deleteMedia(id(req), { id: req.auth!.user.id, ip: requestMeta(req).ip });
  sendSuccess(res, null, "Media deleted");
}

/** Private file access for admins. Documents, videos and original images are never public. */
export async function file(req: Request, res: Response) {
  const { variant } = valid<z.infer<typeof mediaVariantQuery>>(req, "query");
  const found = await media.privateFilePath(id(req), variant);
  res.setHeader("Cache-Control", "private, no-store");
  res.sendFile(found.abs, { dotfiles: "deny" }, (error) => {
    if (error && !res.headersSent) res.status(404).json({ success: false, message: "File not found" });
  });
}
