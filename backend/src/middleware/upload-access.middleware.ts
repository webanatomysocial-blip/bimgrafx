import type { NextFunction, Request, Response } from "express";
import type { RowDataPacket } from "mysql2";
import { db } from "../config/database";
import { resolveSession } from "../services/auth.service";
import { SESSION_COOKIE } from "./auth.middleware";

/** Only these folders are ever served, and only for a file that the media table knows about. */
const SERVABLE = /^(blogs|portfolio|thumbnails)\/[A-Za-z0-9][A-Za-z0-9._-]*$/;

/**
 * Decides whether an upload may be read. Admins may read any image (so the library and drafts work).
 * Everyone else may read an image only while it is used by published, already-live content or as a default
 * site image. Anything else answers 404, so unpublished media cannot be reached by guessing its URL.
 */
export async function uploadAccess(req: Request, res: Response, next: NextFunction) {
  let relative: string;
  try {
    relative = decodeURIComponent(req.path).replace(/^\/+/, "");
  } catch {
    return res.status(404).end();
  }
  if (!SERVABLE.test(relative)) return res.status(404).end();

  const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
  if (token && (await resolveSession(token))) {
    res.setHeader("Cache-Control", "private, no-cache");
    return next();
  }

  const [media] = await db.query<RowDataPacket[]>("SELECT id FROM media WHERE file_path = ? OR thumbnail_path = ? LIMIT 1", [relative, relative]);
  const mediaId = media[0]?.id;
  if (!mediaId) return res.status(404).end();

  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT (
        EXISTS (SELECT 1 FROM blogs b
                WHERE b.status = 'published' AND b.published_at <= UTC_TIMESTAMP()
                  AND (b.featured_image_id = ? OR b.social_image_id = ?))
     OR EXISTS (SELECT 1 FROM projects p
                WHERE p.status = 'published' AND p.published_at <= UTC_TIMESTAMP()
                  AND (p.cover_image_id = ? OR p.social_image_id = ?))
     OR EXISTS (SELECT 1 FROM project_images pi JOIN projects p ON p.id = pi.project_id
                WHERE p.status = 'published' AND p.published_at <= UTC_TIMESTAMP() AND pi.media_id = ?)
     OR EXISTS (SELECT 1 FROM settings s
                WHERE s.setting_key IN ('default_social_image_id', 'default_logo_id') AND s.setting_value = ?)
     ) AS visible`,
    [mediaId, mediaId, mediaId, mediaId, mediaId, String(mediaId)],
  );
  if (!rows[0]?.visible) return res.status(404).end();

  res.setHeader("Cache-Control", "public, max-age=86400");
  next();
}
