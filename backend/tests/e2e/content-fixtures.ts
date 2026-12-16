/**
 * Synthetic articles for the public Insights pages, written into the disposable E2E database only.
 * The text is invented for testing and is not BimgrafX content. Drafts and archived rows check that they stay private.
 */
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
