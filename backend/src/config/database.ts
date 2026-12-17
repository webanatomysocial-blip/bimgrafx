import mysql from "mysql2/promise";
import { env } from "./env";
import { databaseConnectionOptions } from "./db-connection";

export const db = mysql.createPool({
  ...databaseConnectionOptions(env),
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: "utf8mb4",
  // Dates are read and written as UTC.
  timezone: "Z",
});

// Every pooled connection stores TIMESTAMP/DATETIME values in UTC, whatever the host's local zone.
db.pool.on("connection", (connection) => {
  connection.query("SET time_zone = '+00:00'");
});

export async function testDatabase() {
  await db.query("SELECT 1");
  console.log("MySQL connected successfully");
}

export async function closeDatabase() {
  await db.end();
}

/** Runs fn inside a transaction; rolls back on any thrown error. */
export async function withTransaction<T>(fn: (conn: mysql.PoolConnection) => Promise<T>): Promise<T> {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}
