import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import sharp from "sharp";
import { db, withTransaction } from "../config/database";
import { env, mediaFolders, uploadRoot } from "../config/env";
import type { MediaDto, MediaType } from "../models";
import { uploadLimits } from "../middleware/upload.middleware";
import { ApiError } from "../utils/http";
import { log } from "../utils/logger";
import { makePagination, offsetFor, type Pagination } from "../utils/pagination";
import { logActivity } from "./activity.service";
import { scheduleRevalidation } from "./revalidation.service";

export type UploadPurpose = "blog" | "portfolio" | "document" | "video";
type Format = "jpeg" | "png" | "webp" | "gif" | "pdf" | "mp4" | "webm";

const MAX_INPUT_PIXELS = 60_000_000; // decompression-bomb guard
const THUMBNAIL_WIDTH = 480;
const THUMBNAIL_QUALITY = 80;

const ALLOWED_FORMATS: Record<UploadPurpose, Format[]> = {
  blog: ["jpeg", "png", "webp", "gif"],
  portfolio: ["jpeg", "png", "webp", "gif"],
  document: ["pdf"],
  video: ["mp4", "webm"],
};

// ISO base media brands that are not MP4/MOV (HEIC, AVIF, etc.) must not pass as video.
const MP4_BRANDS = new Set(["isom", "iso2", "iso3", "iso4", "iso5", "iso6", "mp41", "mp42", "M4V ", "avc1", "dash"]);

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const EBML_SIGNATURE = Buffer.from([0x1a, 0x45, 0xdf, 0xa3]);

/** Detects the real file type from its bytes. Browser MIME types and extensions are ignored. SVG, HTML and executables never match. */
export function detectFormat(buf: Buffer): Format | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.subarray(0, 8).equals(PNG_SIGNATURE)) return "png";
  if (buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP") return "webp";
  const gifHead = buf.toString("latin1", 0, 6);
  if (gifHead === "GIF87a" || gifHead === "GIF89a") return "gif";
  if (buf.toString("latin1", 0, 5) === "%PDF-") return "pdf";
  if (buf.toString("latin1", 4, 8) === "ftyp" && MP4_BRANDS.has(buf.toString("latin1", 8, 12))) return "mp4";
  if (buf.subarray(0, 4).equals(EBML_SIGNATURE) && buf.subarray(0, 64).toString("latin1").includes("webm")) return "webm";
  return null;
}

function categoryOf(format: Format): MediaType {
  if (format === "pdf") return "document";
  if (format === "mp4" || format === "webm") return "video";
  return "image";
}

const EXTENSION: Record<Format, string> = {
  jpeg: ".jpg",
  png: ".png",
  webp: ".webp",
  gif: ".gif",
  pdf: ".pdf",
  mp4: ".mp4",
  webm: ".webm",
};

function publicUrlFor(relativePath: string | null): string | null {
  if (!relativePath) return null;
  // Same-origin path. The browser reaches it through the site's /uploads rewrite, so cookies and CORS never apply.
  return `/uploads/${relativePath}`;
}

/** Resolves a stored relative path and refuses anything that escapes the upload root. */
export function absoluteUploadPath(relativePath: string): string {
  const abs = path.resolve(uploadRoot, relativePath);
  if (abs !== uploadRoot && !abs.startsWith(uploadRoot + path.sep)) {
    throw new Error("Path escapes upload root");
  }
  return abs;
}

async function writeNew(relativePath: string, data: Buffer) {
  const abs = absoluteUploadPath(relativePath);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  // flag "wx" fails if the file exists: stored media is never overwritten.
  await fs.writeFile(abs, data, { flag: "wx" });
}

async function removeFiles(relativePaths: (string | null | undefined)[]) {
  for (const rel of relativePaths) {
    if (!rel) continue;
    try {
      await fs.unlink(absoluteUploadPath(rel));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        log("warn", "Could not remove media file", { path: rel });
      }
    }
  }
}

function safeOriginalName(name: string) {
  const base = path.basename(name).replace(/[\u0000-\u001f<>:"/\\|?*]/g, "_").trim();
  return (base || "upload").slice(0, 255);
}

async function processImage(buffer: Buffer, maxWidth: number, quality: number) {
  const main = await sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS })
    .rotate() // applies EXIF orientation; metadata is stripped by default
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality })
    .toBuffer({ resolveWithObject: true });

  const thumbnail = await sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS })
    .rotate()
    .resize({ width: THUMBNAIL_WIDTH, withoutEnlargement: true })
    .webp({ quality: THUMBNAIL_QUALITY })
    .toBuffer();

  return { main: main.data, width: main.info.width, height: main.info.height, thumbnail };
}

interface PendingFile {
  originalName: string;
  mediaType: MediaType;
  mimeType: string;
  fileName: string;
  filePath: string;
  thumbnailPath: string | null;
  originalPath: string | null;
  originalSize: number;
  fileSize: number;
  width: number | null;
  height: number | null;
}

export async function uploadMedia(
  files: Express.Multer.File[],
  purpose: UploadPurpose,
  actor: { id: number; ip: string | null },
): Promise<MediaDto[]> {
  if (files.length === 0) throw new ApiError(400, "No files were uploaded");

  const written: string[] = [];
  const pending: PendingFile[] = [];

  try {
    for (const file of files) {
      const name = safeOriginalName(file.originalname);
      const format = detectFormat(file.buffer);
      if (!format || !ALLOWED_FORMATS[purpose].includes(format)) {
        throw new ApiError(415, `"${name}" is not an allowed file type for this upload`);
      }

      const mediaType = categoryOf(format);
      const limit = uploadLimits.maxBytes[mediaType];
      if (file.size > limit) {
        throw new ApiError(413, `"${name}" is larger than the ${Math.round(limit / 1024 / 1024)} MB limit`);
      }

      const id = randomUUID();

      if (mediaType === "image") {
        let processed: Awaited<ReturnType<typeof processImage>>;
        try {
          processed = await processImage(file.buffer, env.MAX_IMAGE_WIDTH, env.IMAGE_QUALITY);
        } catch {
          throw new ApiError(422, `"${name}" could not be read as an image`);
        }

        const folder = purpose === "portfolio" ? mediaFolders.portfolio : mediaFolders.blog;
        const originalPath = `${mediaFolders.original}/${id}${EXTENSION[format]}`;
        const filePath = `${folder}/${id}.webp`;
        const thumbnailPath = `${mediaFolders.thumbnail}/${id}-thumb.webp`;

        await writeNew(originalPath, file.buffer);
        written.push(originalPath);
        await writeNew(filePath, processed.main);
        written.push(filePath);
        await writeNew(thumbnailPath, processed.thumbnail);
        written.push(thumbnailPath);

        pending.push({
          originalName: name,
          mediaType,
          mimeType: "image/webp",
          fileName: `${id}.webp`,
          filePath,
          thumbnailPath,
          originalPath,
          originalSize: file.size,
          fileSize: processed.main.length,
          width: processed.width,
          height: processed.height,
        });
      } else {
        const folder = mediaType === "document" ? mediaFolders.document : mediaFolders.video;
        const fileName = `${id}${EXTENSION[format]}`;
        const filePath = `${folder}/${fileName}`;
        await writeNew(filePath, file.buffer);
        written.push(filePath);

        pending.push({
          originalName: name,
          mediaType,
          mimeType: format === "pdf" ? "application/pdf" : format === "webm" ? "video/webm" : "video/mp4",
          fileName,
          filePath,
          thumbnailPath: null,
          originalPath: null,
          originalSize: file.size,
          fileSize: file.size,
          width: null,
          height: null,
        });
      }
    }

    const ids = await withTransaction(async (conn) => {
      const inserted: number[] = [];
      for (const item of pending) {
        const [result] = await conn.query<ResultSetHeader>(
          `INSERT INTO media
             (original_name, file_name, file_path, thumbnail_path, original_path, original_size,
              mime_type, media_type, file_size, width, height, uploaded_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            item.originalName,
            item.fileName,
            item.filePath,
            item.thumbnailPath,
            item.originalPath,
            item.originalSize,
            item.mimeType,
            item.mediaType,
            item.fileSize,
            item.width,
            item.height,
            actor.id,
          ],
        );
        inserted.push(result.insertId);
      }
      return inserted;
    });

    for (const id of ids) {
      await logActivity({ userId: actor.id, action: "media.uploaded", entityType: "media", entityId: id, summary: "File uploaded", ipAddress: actor.ip });
    }

    return getMediaByIds(ids);
  } catch (error) {
    // Nothing is left behind on disk if validation or the database write fails.
    await removeFiles(written);
    throw error;
  }
}

export function toMediaDto(row: RowDataPacket): MediaDto {
  const isImage = row.media_type === "image";
  return {
    id: Number(row.id),
    originalName: String(row.original_name),
    mediaType: row.media_type as MediaType,
    mimeType: String(row.mime_type),
    url: isImage ? publicUrlFor(String(row.file_path)) : null,
    thumbnailUrl: isImage ? publicUrlFor(row.thumbnail_path ? String(row.thumbnail_path) : null) : null,
    altText: row.alt_text ?? null,
    width: row.width === null ? null : Number(row.width),
    height: row.height === null ? null : Number(row.height),
    fileSize: Number(row.file_size),
    createdAt: new Date(row.created_at).toISOString(),
  };
}

async function getMediaByIds(ids: number[]): Promise<MediaDto[]> {
  if (ids.length === 0) return [];
  const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM media WHERE id IN (?) ORDER BY id", [ids]);
  return rows.map(toMediaDto);
}

export interface MediaListQuery {
  page: number;
  limit: number;
  q?: string;
  type: MediaType | "all";
  sort: "created_at" | "file_size" | "original_name";
  order: "asc" | "desc";
}

const SORT_SQL: Record<MediaListQuery["sort"], string> = {
  created_at: "m.created_at",
  file_size: "m.file_size",
  original_name: "m.original_name",
};

export async function listMedia(query: MediaListQuery): Promise<{ items: (MediaDto & { usageCount: number })[]; pagination: Pagination }> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (query.type !== "all") {
    where.push("m.media_type = ?");
    params.push(query.type);
  }
  if (query.q) {
    where.push("(m.original_name LIKE ? OR m.alt_text LIKE ?)");
    const like = `%${query.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    params.push(like, like);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [[{ total }]] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM media m ${whereSql}`, params);
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT m.*,
        (SELECT COUNT(*) FROM blogs b WHERE b.featured_image_id = m.id OR b.social_image_id = m.id)
      + (SELECT COUNT(*) FROM projects p WHERE p.cover_image_id = m.id OR p.social_image_id = m.id)
      + (SELECT COUNT(*) FROM project_images pi WHERE pi.media_id = m.id)
      + (SELECT COUNT(*) FROM page_seo ps WHERE ps.og_image_id = m.id OR ps.twitter_image_id = m.id)
      + (SELECT COUNT(*) FROM settings s WHERE s.setting_key IN ('default_social_image_id', 'default_logo_id') AND s.setting_value = CAST(m.id AS CHAR) COLLATE utf8mb4_unicode_ci) AS usage_count
       FROM media m
       ${whereSql}
       ORDER BY ${SORT_SQL[query.sort]} ${query.order === "asc" ? "ASC" : "DESC"}, m.id DESC
       LIMIT ? OFFSET ?`,
    [...params, query.limit, offsetFor(query.page, query.limit)],
  );

  return {
    items: rows.map((row) => ({ ...toMediaDto(row), usageCount: Number(row.usage_count) })),
    pagination: makePagination(query.page, query.limit, Number(total)),
  };
}

export async function getMedia(id: number) {
  const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM media WHERE id = ? LIMIT 1", [id]);
  const row = rows[0];
  if (!row) throw new ApiError(404, "Media not found");
  const references = await countReferences(id);
  return { ...toMediaDto(row), originalSize: row.original_size === null ? null : Number(row.original_size), references };
}

export async function countReferences(id: number) {
  const [[row]] = await db.query<RowDataPacket[]>(
    `SELECT
        (SELECT COUNT(*) FROM blogs WHERE featured_image_id = ? OR social_image_id = ?) AS blogs,
        (SELECT COUNT(*) FROM projects WHERE cover_image_id = ? OR social_image_id = ?) AS projects,
        (SELECT COUNT(*) FROM project_images WHERE media_id = ?) AS galleries,
        (SELECT COUNT(*) FROM settings WHERE setting_key IN ('default_social_image_id', 'default_logo_id') AND setting_value = ?) AS settings,
        (SELECT COUNT(*) FROM page_seo WHERE og_image_id = ? OR twitter_image_id = ?) AS page_seo`,
    [id, id, id, id, id, String(id), id, id],
  );
  return {
    blogs: Number(row.blogs),
    projects: Number(row.projects),
    galleries: Number(row.galleries),
    settings: Number(row.settings),
    pageSeo: Number(row.page_seo),
  };
}

export async function updateMedia(id: number, input: { altText?: string | null; originalName?: string }, actor: { id: number; ip: string | null }) {
  const [existing] = await db.query<RowDataPacket[]>("SELECT id FROM media WHERE id = ?", [id]);
  if (!existing.length) throw new ApiError(404, "Media not found");

  const sets: string[] = [];
  const params: unknown[] = [];
  if (input.altText !== undefined) {
    sets.push("alt_text = ?");
    params.push(input.altText);
  }
  if (input.originalName !== undefined) {
    sets.push("original_name = ?");
    params.push(input.originalName);
  }
  if (sets.length) {
    await db.query(`UPDATE media SET ${sets.join(", ")} WHERE id = ?`, [...params, id]);
  }
  if (input.altText !== undefined) scheduleRevalidation(["blogs", "projects", "settings", "seo"]); // alt text appears in cached listings
  await logActivity({ userId: actor.id, action: "media.updated", entityType: "media", entityId: id, summary: "Media details updated", ipAddress: actor.ip });
  return getMedia(id);
}

export async function deleteMedia(id: number, actor: { id: number; ip: string | null }) {
  const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM media WHERE id = ? LIMIT 1", [id]);
  const row = rows[0];
  if (!row) throw new ApiError(404, "Media not found");

  const refs = await countReferences(id);
  const total = refs.blogs + refs.projects + refs.galleries + refs.settings + refs.pageSeo;
  if (total > 0) {
    throw new ApiError(409, `This file is used in ${total} place(s). Remove it from that content before deleting it.`);
  }

  await db.query("DELETE FROM media WHERE id = ?", [id]);
  await removeFiles([row.file_path, row.thumbnail_path, row.original_path]);
  await logActivity({ userId: actor.id, action: "media.deleted", entityType: "media", entityId: id, summary: `Deleted ${row.original_name}`, ipAddress: actor.ip });
}

/** Returns the absolute path for an admin file download or preview. */
export async function privateFilePath(id: number, variant: "default" | "original") {
  const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM media WHERE id = ? LIMIT 1", [id]);
  const row = rows[0];
  if (!row) throw new ApiError(404, "Media not found");
  const rel = variant === "original" && row.original_path ? row.original_path : row.file_path;
  return { abs: absoluteUploadPath(String(rel)), name: String(row.original_name), mime: String(row.mime_type) };
}

/** Image lookup used by blog and project forms; rejects ids that are not images. */
export async function assertImageIds(ids: number[]) {
  if (ids.length === 0) return;
  const unique = [...new Set(ids)];
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT id FROM media WHERE id IN (?) AND media_type = 'image'",
    [unique],
  );
  const found = new Set(rows.map((r) => Number(r.id)));
  const missing = unique.filter((id) => !found.has(id));
  if (missing.length) {
    throw new ApiError(422, "Validation failed", missing.map((id) => ({ field: "imageId", message: `Image ${id} does not exist` })));
  }
}

export interface PublicImage {
  id: number;
  url: string | null;
  thumbnailUrl: string | null;
  altText: string | null;
  width: number | null;
  height: number | null;
}

/** Maps joined media columns (prefix e.g. "fi_") to a public image object. */
export function mapImage(row: RowDataPacket, prefix: string): PublicImage | null {
  if (row[`${prefix}id`] === null || row[`${prefix}id`] === undefined) return null;
  return {
    id: Number(row[`${prefix}id`]),
    url: publicUrlFor(String(row[`${prefix}file_path`])),
    thumbnailUrl: publicUrlFor(row[`${prefix}thumbnail_path`] ? String(row[`${prefix}thumbnail_path`]) : null),
    altText: row[`${prefix}alt_text`] ?? null,
    width: row[`${prefix}width`] === null ? null : Number(row[`${prefix}width`]),
    height: row[`${prefix}height`] === null ? null : Number(row[`${prefix}height`]),
  };
}

/** SQL column list for an image joined under an alias, used with mapImage(). */
export function imageColumns(alias: string, prefix: string) {
  return `${alias}.id AS ${prefix}id, ${alias}.file_path AS ${prefix}file_path, ${alias}.thumbnail_path AS ${prefix}thumbnail_path,
          ${alias}.alt_text AS ${prefix}alt_text, ${alias}.width AS ${prefix}width, ${alias}.height AS ${prefix}height`;
}
