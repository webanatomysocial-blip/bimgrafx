/**
 * Recreates the disposable test database: drops every table, applies database/schema.sql, then runs the
 * normal migration runner. It refuses any database that does not end in _test, checks the connected
 * database name before the first DROP, and never creates accounts or content (the suites create their own
 * synthetic ones per run). Run with: npm run db:reset-test
 */
import "dotenv/config";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import mysql from "mysql2/promise";
import { assertConnectedDatabase, assertTestDatabase } from "../../src/config/db-safety";

const run = promisify(execFile);
const TEST_DB = process.env.TEST_DB_NAME ?? "bimgrafx_test";
assertTestDatabase(TEST_DB, "Test database reset");
// Pin every child process and the migration runner to the same disposable database.
process.env.DB_NAME = TEST_DB;
process.env.TEST_DB_NAME = TEST_DB;
process.env.BGX_TEST_RUN = "1";

const backendRoot = path.resolve(__dirname, "..", "..");

function connect() {
  return mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: TEST_DB,
    charset: "utf8mb4",
    timezone: "Z",
    multipleStatements: true,
  });
}

async function main() {
  const conn = await connect();
  try {
    await assertConnectedDatabase(conn, TEST_DB);
    const [tables] = await conn.query<mysql.RowDataPacket[]>("SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE()");
    console.log(`Dropping ${tables.length} table(s) in "${TEST_DB}".`);
    await conn.query("SET FOREIGN_KEY_CHECKS = 0");
    for (const table of tables) await conn.query(`DROP TABLE IF EXISTS \`${String(table.name).replace(/`/g, "")}\``);
    await conn.query("SET FOREIGN_KEY_CHECKS = 1");
    const schema = await fs.readFile(path.resolve(backendRoot, "..", "database", "schema.sql"), "utf8");
    await conn.query(schema);
  } finally {
    await conn.end();
  }

  await run(process.execPath, ["--import", "tsx", "src/scripts/migrate.ts"], { cwd: backendRoot, env: process.env });

  const verify = await connect();
  try {
    await assertConnectedDatabase(verify, TEST_DB);
    const count = async (table: string): Promise<number> => {
      const [rows] = await verify.query<mysql.RowDataPacket[]>(`SELECT COUNT(*) AS c FROM \`${table}\``);
      return Number(rows[0].c);
    };
    const [migrationRows] = await verify.query<mysql.RowDataPacket[]>("SELECT COUNT(*) AS c FROM schema_migrations");
    const summary = {
      schema_migrations: Number(migrationRows[0].c),
      users: await count("users"),
      user_sessions: await count("user_sessions"),
      blogs: await count("blogs"),
      projects: await count("projects"),
      media: await count("media"),
    };
    if (summary.users !== 0 || summary.user_sessions !== 0) throw new Error("Reset left accounts or sessions behind");
    console.log(`Reset complete for "${TEST_DB}": ${JSON.stringify(summary)}`);
  } finally {
    await verify.end();
  }
}

main().catch((error) => {
  console.error("Test database reset failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
