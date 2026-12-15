/**
 * CMS-triggered cache invalidation. A local receiver stands in for the public site.
 * Verifies the tags and shared secret sent after writes, and that a failing receiver never fails a save.
 * Uses the disposable test database only (same guard as api.test.ts).
 */
import "dotenv/config";
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import http, { type Server } from "node:http";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";
import { assertConnectedDatabase, assertTestDatabase } from "../../src/config/db-safety";

const TEST_DB = process.env.TEST_DB_NAME ?? "bimgrafx_test";
assertTestDatabase(TEST_DB, "Revalidation tests");
process.env.BGX_TEST_RUN = "1";
process.env.DB_NAME = TEST_DB;

const backendRoot = path.resolve(__dirname, "..", "..");
const run = promisify(execFile);
const secret = randomBytes(24).toString("base64url");
const password = randomBytes(12).toString("base64url") + "A1!";
const email = `reval-${randomUUID().slice(0, 8)}@example.test`;

interface Received {
  secret: string | undefined;
  tags: string[];
}
const received: Received[] = [];
let receiverFails = false;
let receiver: Server;
let server: Server;
let base = "";
let origin = "";
let uploadRoot = "";
let closeDatabase: () => Promise<void>;
let flushRevalidations: () => Promise<void>;
let cookie = "";
let csrf = "";

async function call(method: string, urlPath: string, json?: object) {
  const headers: Record<string, string> = { Origin: origin, Cookie: cookie };
  if (method !== "GET") headers["X-CSRF-Token"] = csrf;
  if (json) headers["Content-Type"] = "application/json";
  const res = await fetch(base + urlPath, { method, headers, body: json ? JSON.stringify(json) : undefined });
  return { status: res.status, body: (await res.json().catch(() => null)) as { data?: any; message?: string } | null };
}

/** Waits for queued invalidations, then returns the tag sets received since `from`. */
async function sentSince(from: number): Promise<Received[]> {
  await flushRevalidations();
  return received.slice(from);
}

before(async () => {
  // Fixed-length receiver secret; the app must be configured with the same value.
  const receiverPort = await new Promise<number>((resolve) => {
    receiver = http.createServer((req, res) => {
      let data = "";
      req.on("data", (chunk) => (data += chunk));
      req.on("end", () => {
        const parsed = JSON.parse(data) as { tags: string[] };
        received.push({ secret: req.headers["x-revalidate-secret"] as string | undefined, tags: parsed.tags });
        res.statusCode = receiverFails ? 500 : 200;
        res.end("{}");
      });
    }).listen(0, "127.0.0.1", () => resolve((receiver.address() as { port: number }).port));
  });
  process.env.FRONTEND_REVALIDATE_URL = `http://127.0.0.1:${receiverPort}/cms-revalidate`;
  process.env.REVALIDATE_SECRET = secret;

  const conn = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: TEST_DB, timezone: "Z" });
  try {
    await assertConnectedDatabase(conn, TEST_DB);
    await conn.query("INSERT INTO users (name, email, password_hash, role, is_active) VALUES ('Reval Test', ?, ?, 'admin', 1)", [email, await bcrypt.hash(password, 12)]);
  } finally {
    await conn.end();
  }
  await run(process.execPath, ["--import", "tsx", "src/scripts/migrate.ts"], { cwd: backendRoot, env: process.env });

  uploadRoot = await fs.mkdtemp(path.join(os.tmpdir(), "bgx-reval-uploads-"));
  process.env.UPLOAD_DIR = uploadRoot;
  const { createApp } = await import("../../src/app.js");
  const { env } = await import("../../src/config/env.js");
  flushRevalidations = (await import("../../src/services/revalidation.service.js")).flushRevalidations;
  closeDatabase = (await import("../../src/config/database.js")).closeDatabase;
  origin = env.FRONTEND_URL;
  server = await new Promise<Server>((resolve) => {
    const s = createApp().listen(0, "127.0.0.1", () => resolve(s));
  });
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;

  const login = await fetch(`${base}/api/auth/login`, { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
  assert.equal(login.status, 200);
  cookie = (login.headers.get("set-cookie") ?? "").split(";")[0];
  csrf = ((await login.json()) as { data: { csrfToken: string } }).data.csrfToken;
});

after(async () => {
  await new Promise<void>((resolve) => server?.close(() => resolve()) ?? resolve());
  await new Promise<void>((resolve) => receiver?.close(() => resolve()) ?? resolve());
  await closeDatabase?.();
  if (uploadRoot) await fs.rm(uploadRoot, { recursive: true, force: true });
});

describe("CMS-triggered invalidation", () => {
  it("publishing a blog sends its own tags with the shared secret", async () => {
    const from = received.length;
    const created = await call("POST", "/api/admin/blogs", { title: `Reval post ${email}`, status: "published", publishedAt: "2020-01-01T00:00:00.000Z" });
    assert.equal(created.status, 201);
    const [sent] = await sentSince(from);
    assert.equal(sent.secret, secret);
    assert.ok(sent.tags.includes("blogs"));
    assert.ok(sent.tags.includes(`blog:${created.body!.data.slug}`));
    globalThis.__revalBlog = { id: created.body!.data.id, version: created.body!.data.version, slug: created.body!.data.slug };
  });

  it("deleting a blog sends the matching blog tag", async () => {
    const blog = globalThis.__revalBlog!;
    const from = received.length;
    assert.equal((await call("DELETE", `/api/admin/blogs/${blog.id}`)).status, 200);
    const [sent] = await sentSince(from);
    assert.deepEqual(sent.tags.sort(), ["blog:" + blog.slug, "blogs"].sort());
  });

  it("settings changes send only the settings tag", async () => {
    const from = received.length;
    assert.equal((await call("PATCH", "/api/admin/settings", { siteDescription: `Reval ${email}` })).status, 200);
    const sent = await sentSince(from);
    assert.equal(sent.length, 1);
    assert.deepEqual(sent[0].tags, ["settings"]);
  });

  it("taxonomy changes send the tags they affect", async () => {
    const from = received.length;
    const created = await call("POST", "/api/admin/blog-categories", { name: `Reval ${randomUUID().slice(0, 6)}` });
    assert.equal(created.status, 201);
    const [sent] = await sentSince(from);
    assert.deepEqual(sent.tags, ["blogs"]);
  });

  it("a failing public site never fails the CMS save", async () => {
    receiverFails = true;
    try {
      const from = received.length;
      const saved = await call("PATCH", "/api/admin/settings", { siteName: `Reval name ${email}` });
      assert.equal(saved.status, 200);
      const sent = await sentSince(from);
      assert.equal(sent.length, 1, "the invalidation was still attempted");
      const settings = await call("GET", "/api/admin/settings");
      assert.equal(settings.body?.data?.siteName, `Reval name ${email}`);
    } finally {
      receiverFails = false;
    }
  });
});

declare global {
  // eslint-disable-next-line no-var
  var __revalBlog: { id: number; version: number; slug: string } | undefined;
}
