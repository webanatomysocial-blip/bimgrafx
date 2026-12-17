import fs from "node:fs";
import type { ConnectionOptions } from "mysql2";

export interface DatabaseSettings {
  DB_HOST?: string;
  DB_PORT?: number | string;
  DB_USER?: string;
  DB_PASSWORD?: string;
  /** Unix socket of a local MySQL server. Preferred when set: no TLS needed for caching_sha2_password. */
  DB_SOCKET_PATH?: string;
  /** CA certificate for TLS over TCP. When set, TLS is on and the server certificate is always verified. */
  DB_SSL_CA_PATH?: string;
}

/**
 * Connection options shared by the API pool, the migration runner, the seed and reset scripts, and the tests, so every
 * connection behaves the same. MySQL 8+/9+ uses caching_sha2_password, and a fresh TCP login without TLS needs the
 * server's RSA key, which fails once the server's auth cache is cold. A socket connection avoids that without weakening
 * anything. Certificate verification is never disabled.
 */
export function databaseConnectionOptions(settings: DatabaseSettings): ConnectionOptions {
  const socketPath = settings.DB_SOCKET_PATH?.trim();
  const caPath = settings.DB_SSL_CA_PATH?.trim();
  return {
    ...(socketPath
      ? { socketPath }
      : { host: settings.DB_HOST || "localhost", port: Number(settings.DB_PORT || 3306) }),
    user: settings.DB_USER,
    password: settings.DB_PASSWORD ?? "",
    ssl: caPath ? { ca: fs.readFileSync(caPath), rejectUnauthorized: true } : undefined,
  };
}
