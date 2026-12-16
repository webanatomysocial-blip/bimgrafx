/**
 * Prepares the disposable database and upload folder for the Playwright suite.
 * Called by e2e/playwright.config.ts before the servers start. Passwords come from the environment
 * (generated per run by the config) and are never written to disk.
 */
import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";
import { assertConnectedDatabase, assertTestDatabase } from "../../src/config/db-safety";
import { seedPaginationFixtures } from "./pagination-fixtures";
import { seedBlogFixtures, seedProjectFixtures } from "./content-fixtures";

const TEST_DB = process.env.TEST_DB_NAME ?? "bimgrafx_test";
assertTestDatabase(TEST_DB, "E2E seed");
process.env.BGX_TEST_RUN = "1";
// dotenv does not override existing variables, so this pins every connection made below, including the migration child, to the test database.
process.env.DB_NAME = TEST_DB;

const adminPassword = process.env.E2E_ADMIN_PASSWORD;
const editorPassword = process.env.E2E_EDITOR_PASSWORD;
const uploadDir = process.env.E2E_UPLOAD_DIR;
if (!adminPassword || !editorPassword || !uploadDir) throw new Error("E2E_ADMIN_PASSWORD, E2E_EDITOR_PASSWORD and E2E_UPLOAD_DIR are required.");
if (!uploadDir.includes("bgx-e2e-uploads")) throw new Error("E2E_UPLOAD_DIR must be the dedicated E2E temp folder.");
// Narrowed copies: TypeScript does not carry the checks above into main().
const ADMIN_PW: string = adminPassword;
const EDITOR_PW: string = editorPassword;
const UPLOAD_DIR: string = uploadDir;

const backendRoot = path.resolve(__dirname, "..", "..");

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: TEST_DB,
    charset: "utf8mb4",
    timezone: "Z",
    multipleStatements: true,
  });
  try {
    await assertConnectedDatabase(conn, TEST_DB);
    const schema = await fs.readFile(path.resolve(backendRoot, "..", "database", "schema.sql"), "utf8");
    const [tables] = await conn.query<import("mysql2").RowDataPacket[]>("SELECT table_name AS name FROM information_schema.tables WHERE table_schema = ?", [TEST_DB]);
    await conn.query("SET FOREIGN_KEY_CHECKS = 0");
    for (const table of tables) await conn.query(`DROP TABLE IF EXISTS \`${String(table.name).replace(/`/g, "")}\``);
    await conn.query("SET FOREIGN_KEY_CHECKS = 1");
    await conn.query(schema);
    await conn.query("INSERT INTO users (name, email, password_hash, role, is_active) VALUES ('E2E Admin', 'e2e-admin@example.test', ?, 'admin', 1)", [await bcrypt.hash(ADMIN_PW, 12)]);
    await conn.query("INSERT INTO users (name, email, password_hash, role, is_active) VALUES ('E2E Editor', 'e2e-editor@example.test', ?, 'editor', 1)", [await bcrypt.hash(EDITOR_PW, 12)]);
  } finally {
    await conn.end();
  }

  // Apply migrations through the same runner the app uses.
  const { execFileSync } = await import("node:child_process");
  execFileSync(process.execPath, ["--import", "tsx", "src/scripts/migrate.ts"], { cwd: backendRoot, env: process.env, stdio: "pipe" });

  // Synthetic content goes in after the migrations, so it uses the same tables the app uses.
  const content = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: TEST_DB,
    charset: "utf8mb4",
    timezone: "Z",
    multipleStatements: true,
  });
  try {
    await seedBlogFixtures(content);
    await seedProjectFixtures(content);
    // Load More tests need more records than one page; only added when asked (see pagination-fixtures.ts).
    if (process.env.BGX_E2E_PAGINATION === "1") await seedPaginationFixtures(content);
  } finally {
    await content.end();
  }

  // Only the dedicated E2E temp folder is emptied; real storage is never touched.
  await fs.rm(UPLOAD_DIR, { recursive: true, force: true });
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  console.log(`E2E database ${TEST_DB} reset and seeded.`);
}

main().catch((error) => {
  console.error("E2E seed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
