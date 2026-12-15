/**
 * Rate-limit behaviour against the real app. Runs as its own process so it can use tiny limits.
 * Limits: login 3 per 15 minutes, public reads 10 per minute, admin/other API 10 per minute (the configured minimum).
 * Uses the disposable test database only (same guard as api.test.ts).
 */
import "dotenv/config";
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { Server } from "node:http";
import { promisify } from "node:util";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";
import { assertConnectedDatabase, assertTestDatabase } from "../../src/config/db-safety";

const TEST_DB = process.env.TEST_DB_NAME ?? "bimgrafx_test";
assertTestDatabase(TEST_DB, "Rate-limit tests");
process.env.BGX_TEST_RUN = "1";
process.env.DB_NAME = TEST_DB;
// Must be set before the app modules load, because config/env.ts reads them once.
process.env.LOGIN_RATE_LIMIT_MAX = "3";
process.env.PUBLIC_API_RATE_LIMIT_PER_MINUTE = "10";
process.env.ADMIN_API_RATE_LIMIT_PER_MINUTE = "10";
delete process.env.TRUST_PROXY;

const backendRoot = path.resolve(__dirname, "..", "..");
const run = promisify(execFile);
const password = randomBytes(12).toString("base64url") + "A1!";
const email = `rate-${randomUUID().slice(0, 8)}@example.test`;

let server: Server;
let base = "";
let origin = "";
let uploadRoot = "";
let closeDatabase: () => Promise<void>;

async function request(method: string, urlPath: string, options: { json?: object; cookie?: string; csrf?: string; forwardedFor?: string } = {}) {
  const headers: Record<string, string> = { Origin: origin };
  if (options.cookie) headers.Cookie = options.cookie;
  if (options.csrf && method !== "GET") headers["X-CSRF-Token"] = options.csrf;
  if (options.forwardedFor) headers["X-Forwarded-For"] = options.forwardedFor;
  let body: string | undefined;
  if (options.json) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.json);
  }
  const res = await fetch(base + urlPath, { method, headers, body });
  const json = (await res.json().catch(() => null)) as { success?: boolean; data?: { csrfToken?: string } } | null;
  return { status: res.status, json, headers: res.headers };
}

before(async () => {
  const conn = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: TEST_DB, timezone: "Z" });
  try {
    await assertConnectedDatabase(conn, TEST_DB);
    await conn.query("INSERT INTO users (name, email, password_hash, role, is_active) VALUES ('Rate Test', ?, ?, 'admin', 1)", [email, await bcrypt.hash(password, 12)]);
  } finally {
    await conn.end();
  }
  await run(process.execPath, ["--import", "tsx", "src/scripts/migrate.ts"], { cwd: backendRoot, env: process.env });

  uploadRoot = await fs.mkdtemp(path.join(os.tmpdir(), "bgx-rate-uploads-"));
  process.env.UPLOAD_DIR = uploadRoot;
  const { createApp } = await import("../../src/app.js");
  const { env } = await import("../../src/config/env.js");
  closeDatabase = (await import("../../src/config/database.js")).closeDatabase;
  origin = env.FRONTEND_URL;
  server = await new Promise<Server>((resolve) => {
    const s = createApp().listen(0, "127.0.0.1", () => resolve(s));
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Server did not start");
  base = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve) => server?.close(() => resolve()) ?? resolve());
  await closeDatabase?.();
  if (uploadRoot) await fs.rm(uploadRoot, { recursive: true, force: true });
});

describe("rate limits", () => {
  it("public reads have their own budget and send draft-7 headers", async () => {
    for (let i = 0; i < 10; i += 1) assert.equal((await request("GET", "/api/blogs")).status, 200);
    const limited = await request("GET", "/api/blogs");
    assert.equal(limited.status, 429);
    assert.equal(limited.json?.success, false);
    assert.ok(limited.headers.get("ratelimit"), "RateLimit header is sent");
  });

  it("exhausting public reads does not block the admin API", async () => {
    // Login is an admin-budget request, so it still works even though public reads are exhausted.
    const login = await request("POST", "/api/auth/login", { json: { email, password } });
    assert.equal(login.status, 200);
    const cookie = (login.headers.get("set-cookie") ?? "").split(";")[0];
    const csrf = login.json!.data!.csrfToken!;
    assert.equal((await request("GET", "/api/blogs")).status, 429);
    assert.equal((await request("GET", "/api/admin/dashboard/stats", { cookie })).status, 200);
    globalThis.__rateSession = { cookie, csrf };
  });

  it("login stays strict and a forged X-Forwarded-For cannot reset it", async () => {
    const wrong = { email, password: "wrong-password-value" };
    assert.equal((await request("POST", "/api/auth/login", { json: wrong })).status, 401);
    assert.equal((await request("POST", "/api/auth/login", { json: wrong })).status, 401);
    // The successful login and two failures used the 3 allowed attempts; the next one is blocked,
    // even when the caller claims a new client address.
    const blocked = await request("POST", "/api/auth/login", { json: wrong, forwardedFor: "203.0.113.99" });
    assert.equal(blocked.status, 429);
    assert.equal(blocked.json?.success, false);
  });

  it("the admin API budget is enforced separately from public reads", async () => {
    const session = globalThis.__rateSession!;
    let hitLimit = false;
    for (let i = 0; i < 12; i += 1) {
      const res = await request("GET", "/api/admin/dashboard/stats", { cookie: session.cookie });
      if (res.status === 429) {
        hitLimit = true;
        break;
      }
      assert.equal(res.status, 200);
    }
    assert.ok(hitLimit, "admin budget should be reached within the configured limit");
  });
});

declare global {
  // eslint-disable-next-line no-var
  var __rateSession: { cookie: string; csrf: string } | undefined;
}
