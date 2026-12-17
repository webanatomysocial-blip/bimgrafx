/**
 * Synthetic articles for the public Insights pages, written into the disposable E2E database only.
 * The text is invented for testing and is not BimgrafX content. Drafts and archived rows check that they stay private.
 */
import fs from "node:fs/promises";
import path from "node:path";
import type mysql from "mysql2/promise";

const BLOG_HTML = `<p>Synthetic test article. It exists only in the disposable E2E database.</p><h3>First heading</h3><p>Second paragraph with a <a href="https://example.test/">link</a>.</p>`;

export async function seedBlogFixtures(conn: mysql.Connection) {
  await conn.query("INSERT INTO blog_categories (name, slug) VALUES ('Design', 'design'), ('Technology', 'technology')");
  await conn.query("INSERT INTO tags (name, slug) VALUES ('BIM', 'bim'), ('Coordination', 'coordination')");

  const rows: [string, string, string, string, string, number, number, number | null][] = [
    // [slug, title, excerpt, status, publishedAt, isFeatured, readingTime, categoryId]
    ["test-article-one", "Test article one: the first published post", "Synthetic excerpt one.", "published", "2026-12-10 09:00:00", 1, 6, 1],
    ["test-article-two", "Test article two: the second published post", "Synthetic excerpt two.", "published", "2026-08-24 09:00:00", 0, 4, 2],
    ["test-article-three", "Test article three: the third published post", "Synthetic excerpt three.", "published", "2026-08-21 09:00:00", 0, 5, 1],
    ["test-article-four", "Test article four: the fourth published post", "Synthetic excerpt four.", "published", "2026-08-12 09:00:00", 0, 3, null],
    ["test-article-draft", "Test draft that must stay private", "Draft excerpt.", "draft", "2026-08-01 09:00:00", 0, 2, null],
    ["test-article-archived", "Test archived post that must stay private", "Archived excerpt.", "archived", "2026-07-01 09:00:00", 0, 2, null],
  ];
  for (const [slug, title, excerpt, status, publishedAt, featured, minutes, categoryId] of rows) {
    await conn.query(
      "INSERT INTO blogs (title, slug, excerpt, content, status, is_featured, published_at, reading_time_minutes, category_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [title, slug, excerpt, BLOG_HTML, status, featured, publishedAt, minutes, categoryId],
    );
  }
  // Tags on the first article, so the detail page shows them.
  await conn.query("INSERT INTO blog_tags (blog_id, tag_id) SELECT b.id, t.id FROM blogs b JOIN tags t ON t.slug IN ('bim', 'coordination') WHERE b.slug = 'test-article-one'");
}

/**
 * Synthetic projects for the public Projects pages. They have no cover or gallery images, so the tests never depend on
 * uploaded files. The filter taxonomies use INSERT IGNORE, in case migrations already created them.
 */
export async function seedProjectFixtures(conn: mysql.Connection) {
  await conn.query("INSERT IGNORE INTO project_categories (name, slug) VALUES ('Aviation', 'aviation'), ('Commercial', 'commercial')");
  await conn.query("INSERT IGNORE INTO services (name, slug, display_order) VALUES ('CAD', 'cad', 1), ('Design BIM', 'design-bim', 2)");

  const rows: [string, string, string, string, string, string | null, string | null, number, string | null, number, boolean, string, string | null][] = [
    // [slug, title, excerpt, description, client, location, country, year, area, displayOrder, featured, status, publishedAt]
    ["test-project-one", "Test project one: a published project", "Synthetic project excerpt one.", "<p>Synthetic overview paragraph one.</p>", "Test client", "Test city", "Testland", 2026, "10,000 sq ft", 1, true, "published", "2026-12-10 09:00:00"],
    ["test-project-two", "Test project two: a published project", "Synthetic project excerpt two.", "", "", null, "Otherland", 2025, null, 2, false, "published", "2026-08-24 09:00:00"],
    ["test-project-three", "Test project three: a published project", "", "", "", "Second city", "Testland", 2024, null, 3, false, "published", "2026-08-21 09:00:00"],
    ["test-project-draft", "Test draft project that must stay private", "Draft excerpt.", "", "", null, null, 2026, null, 4, false, "draft", null],
    ["test-project-archived", "Test archived project that must stay private", "Archived excerpt.", "", "", null, null, 2026, null, 5, false, "archived", "2026-07-01 09:00:00"],
  ];
  for (const [slug, title, excerpt, description, client, location, country, year, area, order, featured, status, publishedAt] of rows) {
    await conn.query(
      `INSERT INTO projects (title, slug, excerpt, description, client_name, location, country, project_year, project_area,
         category_id, status, is_featured, display_order, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, (SELECT id FROM project_categories WHERE slug = 'aviation'), ?, ?, ?, ?)`,
      [title, slug, excerpt, description, client || null, location, country, year, area, status, featured ? 1 : 0, order, publishedAt],
    );
  }
  // Only the first project is Aviation, so the Industry filter matches one project.
  await conn.query("UPDATE projects SET category_id = (SELECT id FROM project_categories WHERE slug = 'commercial') WHERE slug IN ('test-project-two', 'test-project-three')");
  // Services on the first two published projects, so the Discipline filter has matches.
  await conn.query("INSERT INTO project_services (project_id, service_id) SELECT p.id, s.id FROM projects p JOIN services s ON s.slug = 'cad' WHERE p.slug = 'test-project-one'");
  await conn.query("INSERT INTO project_services (project_id, service_id) SELECT p.id, s.id FROM projects p JOIN services s ON s.slug = 'design-bim' WHERE p.slug = 'test-project-two'");
}

/**
 * A synthetic cover image for the featured project and the published articles, so the homepage cards and the reveal
 * render with real media. The file is the repository's E2E sample, copied into the disposable E2E upload folder.
 */
export async function seedImageFixtures(conn: mysql.Connection, uploadDir: string) {
  const source = path.resolve(__dirname, "..", "..", "..", "e2e", "fixtures", "e2e-sample.png");
  const relative = "portfolio/test-cover.png";
  await fs.mkdir(path.join(uploadDir, "portfolio"), { recursive: true });
  await fs.copyFile(source, path.join(uploadDir, relative));
  const bytes = (await fs.stat(source)).size;
  await conn.query(
    "INSERT INTO media (original_name, file_name, file_path, thumbnail_path, mime_type, file_size, alt_text, width, height) VALUES (?, ?, ?, ?, 'image/png', ?, 'Synthetic test cover', 640, 420)",
    ["test-cover.png", "test-cover.png", relative, relative, bytes],
  );
  await conn.query("UPDATE projects SET cover_image_id = (SELECT id FROM media WHERE file_path = ?) WHERE slug = 'test-project-one'", [relative]);
  await conn.query("UPDATE blogs SET featured_image_id = (SELECT id FROM media WHERE file_path = ?) WHERE status = 'published'", [relative]);
}
