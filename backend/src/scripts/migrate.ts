import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";
import { env } from "../config/env";
import { databaseConnectionOptions } from "../config/db-connection";
import { assertConnectedDatabase, assertMigrationTarget, isTestRun, parseMigrateArgs } from "../config/db-safety";

/**
 * Applies database/migrations/*.sql in filename order, once each.
 * Records applied versions in schema_migrations. Never edit an applied migration; add a new file.
 *
 *   npm run db:migrate -- --dry-run                 list pending migrations without changing anything
 *   npm run db:migrate -- --target=<DB_NAME>        apply to a non-test database (the name must match exactly)
 *   (test runs set BGX_TEST_RUN=1 and may only apply to a *_test database, with no flag needed)
 */
async function migrate() {
  const args = parseMigrateArgs(process.argv.slice(2));
  const testRun = isTestRun();
  const dbName = env.DB_NAME;
  assertMigrationTarget({ dbName, testRun, testDbName: process.env.TEST_DB_NAME, confirmedTarget: args.target });

  const migrationsDir = path.resolve(__dirname, "..", "..", "..", "database", "migrations");
  const where = env.DB_SOCKET_PATH ? `socket ${env.DB_SOCKET_PATH}` : `${env.DB_HOST}:${env.DB_PORT}`;
  console.log(`Target database: "${dbName}" on ${where} (${testRun ? "test run" : "confirmed"}${args.dryRun ? ", dry run" : ""}).`);

  const conn = await mysql.createConnection({
    ...databaseConnectionOptions(env),
    database: dbName,
    charset: "utf8mb4",
    timezone: "Z",
    multipleStatements: true,
  });

  try {
    await assertConnectedDatabase(conn, dbName);
    await conn.query("SET time_zone = '+00:00'");

    const files = (await fs.readdir(migrationsDir)).filter((f) => f.endsWith(".sql")).sort();
    let applied = new Set<string>();
    try {
      const [appliedRows] = await conn.query<mysql.RowDataPacket[]>("SELECT version FROM schema_migrations");
      applied = new Set(appliedRows.map((row) => String(row.version)));
    } catch (error) {
      // Only a missing table means nothing has been applied yet. Any other error is real and must stop the run.
      if ((error as { code?: string }).code !== "ER_NO_SUCH_TABLE") throw error;
    }
    const pending = files.filter((file) => !applied.has(file));

    if (args.dryRun) {
      console.log(pending.length === 0 ? "Dry run: database is up to date." : `Dry run: would apply ${pending.length} migration(s): ${pending.join(", ")}`);
      return;
    }

    await conn.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(191) NOT NULL PRIMARY KEY,
        applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    for (const file of pending) {
      const sql = await fs.readFile(path.join(migrationsDir, file), "utf8");
      console.log(`Applying ${file}...`);
      await conn.query(sql);
      await conn.query("INSERT INTO schema_migrations (version) VALUES (?)", [file]);
    }

    console.log(pending.length === 0 ? "Database is up to date." : `Applied ${pending.length} migration(s).`);
  } finally {
    await conn.end();
  }
}

migrate().catch((error) => {
  console.error("Migration failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
