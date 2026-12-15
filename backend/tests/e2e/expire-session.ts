/**
 * E2E helper: expires exactly one session row by id, in the disposable test database only.
 * Called by the Playwright auth spec so it can prove an expired session is handled in the browser.
 */
import "dotenv/config";
import mysql from "mysql2/promise";
import { assertConnectedDatabase, assertTestDatabase } from "../../src/config/db-safety";

const TEST_DB = process.env.TEST_DB_NAME ?? "bimgrafx_test";
assertTestDatabase(TEST_DB, "Session expiry helper");
process.env.BGX_TEST_RUN = "1";

const sessionId = process.argv[2] ?? "";
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sessionId)) {
  console.error("Expected one session UUID.");
  process.exit(1);
}

async function main() {
  const conn = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: TEST_DB, timezone: "Z" });
  try {
    await assertConnectedDatabase(conn, TEST_DB);
    const [result] = await conn.query<mysql.ResultSetHeader>("UPDATE user_sessions SET expires_at = UTC_TIMESTAMP() - INTERVAL 1 MINUTE WHERE id = ?", [sessionId]);
    console.log(`Expired ${result.affectedRows} session(s).`);
  } finally {
    await conn.end();
  }
}

main().catch((error) => {
  console.error("Session expiry failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
