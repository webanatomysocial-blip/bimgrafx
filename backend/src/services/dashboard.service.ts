import fs from "node:fs/promises";
import path from "node:path";
import type { RowDataPacket } from "mysql2";
import { db } from "../config/database";
import { uploadRoot } from "../config/env";
import { listActivity } from "./activity.service";

/** Sums every file under the upload folder (originals, WebP, thumbnails). A missing folder counts as empty. */
async function diskUsage(dir: string): Promise<{ bytes: number; files: number }> {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { bytes: 0, files: 0 };
    throw error;
  }
  let bytes = 0;
  let files = 0;
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const nested = await diskUsage(full);
      bytes += nested.bytes;
      files += nested.files;
    } else if (entry.isFile()) {
      bytes += (await fs.stat(full)).size;
      files += 1;
    }
  }
  return { bytes, files };
}

/** Every figure is computed from the database at request time. Nothing is estimated or fabricated. */
export async function getDashboardStats() {
  const [[counts]] = await db.query<RowDataPacket[]>(
    `SELECT
        (SELECT COUNT(*) FROM blogs) AS total_blogs,
        (SELECT COUNT(*) FROM blogs WHERE status = 'published') AS published_blogs,
        (SELECT COUNT(*) FROM blogs WHERE status = 'draft') AS draft_blogs,
        (SELECT COUNT(*) FROM projects) AS total_projects,
        (SELECT COUNT(*) FROM projects WHERE status = 'published') AS published_projects,
        (SELECT COUNT(*) FROM projects WHERE status = 'draft') AS draft_projects,
        (SELECT COUNT(*) FROM projects WHERE is_featured = 1) AS featured_projects,
        (SELECT COUNT(*) FROM media) AS total_media,
        (SELECT COALESCE(SUM(file_size + COALESCE(original_size, 0)), 0) FROM media) AS storage_bytes`,
  );

  const [recentContent] = await db.query<RowDataPacket[]>(
    `(SELECT 'blog' AS type, id, title, status, updated_at FROM blogs ORDER BY updated_at DESC LIMIT 5)
     UNION ALL
     (SELECT 'project' AS type, id, title, status, updated_at FROM projects ORDER BY updated_at DESC LIMIT 5)
     ORDER BY updated_at DESC LIMIT 8`,
  );

  const [recentProjects] = await db.query<RowDataPacket[]>(
    `SELECT id, title, slug, status, is_featured, updated_at FROM projects ORDER BY updated_at DESC LIMIT 5`,
  );

  const activity = await listActivity({ page: 1, limit: 10 });
  const disk = await diskUsage(uploadRoot);

  return {
    totals: {
      blogs: Number(counts.total_blogs),
      publishedBlogs: Number(counts.published_blogs),
      draftBlogs: Number(counts.draft_blogs),
      projects: Number(counts.total_projects),
      publishedProjects: Number(counts.published_projects),
      draftProjects: Number(counts.draft_projects),
      featuredProjects: Number(counts.featured_projects),
      mediaFiles: Number(counts.total_media),
      // Database-tracked: sum of the sizes recorded for each media row (excludes thumbnails and orphaned files).
      storageBytes: Number(counts.storage_bytes),
      // Filesystem: everything in the upload folder, including thumbnails and files with no database row.
      diskBytes: disk.bytes,
      diskFiles: disk.files,
    },
    recentContent: recentContent.map((r) => ({
      type: r.type,
      id: Number(r.id),
      title: r.title,
      status: r.status,
      updatedAt: new Date(r.updated_at).toISOString(),
    })),
    recentlyUpdatedProjects: recentProjects.map((r) => ({
      id: Number(r.id),
      title: r.title,
      slug: r.slug,
      status: r.status,
      isFeatured: Boolean(r.is_featured),
      updatedAt: new Date(r.updated_at).toISOString(),
    })),
    recentActivity: activity.items,
  };
}
