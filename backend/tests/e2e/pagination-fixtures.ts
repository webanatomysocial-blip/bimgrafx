import type mysql from "mysql2/promise";

// Synthetic records for the Load More tests only. seed.ts adds them when BGX_E2E_PAGINATION=1, so the default seed (which
// the other specs count against) is unchanged. Test database only: these rows never reach the main database.
// 14 published articles (three pages at the default page size of 8 with the default seed) and 20 published projects.
export async function seedPaginationFixtures(conn: mysql.Connection) {
  const articleCount = 14;
  for (let i = 1; i <= articleCount; i++) {
    const n = String(i).padStart(2, "0");
    // Newest first: article 01 is the most recent.
    const publishedAt = `2026-11-${String(31 - i).padStart(2, "0")} 09:00:00`;
    await conn.query(
      "INSERT INTO blogs (title, slug, excerpt, content, status, is_featured, published_at, reading_time_minutes, category_id) VALUES (?, ?, ?, ?, 'published', 0, ?, 3, ?)",
      [`Load test article ${n}`, `load-test-article-${n}`, `Load test excerpt ${n}.`, "<p>Synthetic.</p>", publishedAt, i % 2 ? 1 : 2],
    );
  }
  for (const [slug, status] of [["load-test-draft", "draft"], ["load-test-archived", "archived"]] as const) {
    await conn.query(
      "INSERT INTO blogs (title, slug, excerpt, content, status, is_featured, published_at, reading_time_minutes, category_id) VALUES (?, ?, ?, ?, ?, 0, ?, 3, NULL)",
      [`Load test ${status} article`, slug, "Not public.", "<p>Synthetic.</p>", status, status === "archived" ? "2026-07-01 09:00:00" : null],
    );
  }

  const projectCount = 20;
  for (let i = 1; i <= projectCount; i++) {
    const n = String(i).padStart(2, "0");
    const country = i % 3 === 0 ? "Otherland" : "Testland";
    const category = i % 2 ? "aviation" : "commercial";
    await conn.query(
      `INSERT INTO projects (title, slug, excerpt, description, client_name, location, country, project_year, project_area,
         category_id, status, is_featured, display_order, published_at)
       VALUES (?, ?, ?, '', NULL, NULL, ?, 2026, NULL, (SELECT id FROM project_categories WHERE slug = ?), 'published', 0, ?, ?)`,
      [`Load test project ${n}`, `load-test-project-${n}`, `Load test excerpt ${n}.`, country, category, 100 + i, `2026-10-${String(31 - i).padStart(2, "0")} 09:00:00`],
    );
  }
  await conn.query(
    `INSERT INTO projects (title, slug, excerpt, description, country, status, display_order, published_at)
     VALUES ('Load test draft project', 'load-test-draft-project', 'Not public.', '', 'Testland', 'draft', 900, NULL)`,
  );
}
