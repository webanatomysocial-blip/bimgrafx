/**
 * Integration tests. They run the real Express app in-process against a disposable MySQL database.
 *
 * Requirements:
 *   - TEST_DB_NAME (default bimgrafx_test) must end in "_test". The suite refuses to run otherwise,
 *     so it cannot touch the development database.
 *   - The database user in backend/.env needs full privileges on that database.
 *   - Credentials are generated per run; no password is read from or written to any file.
 * Uploads go to a temporary folder, never to the real storage directory.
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
import sharp from "sharp";
import { databaseConnectionOptions } from "../../src/config/db-connection";
import { assertConnectedDatabase, assertTestDatabase } from "../../src/config/db-safety";

const TEST_DB = process.env.TEST_DB_NAME ?? "bimgrafx_test";
assertTestDatabase(TEST_DB, "Integration tests");
// Inherited by the migration child process, which applies the same check.
process.env.BGX_TEST_RUN = "1";

const backendRoot = path.resolve(__dirname, "..", "..");
const run = promisify(execFile);

// These must be set before the app modules load, because config/env.ts reads them once.
process.env.DB_NAME = TEST_DB;
process.env.LOGIN_RATE_LIMIT_MAX = "1000";

type Json = Record<string, unknown>;
interface ApiResponse {
  status: number;
  body: {
    success?: boolean;
    message?: string;
    data?: any;
    errors?: { field: string; message: string }[];
    pagination?: { page: number; limit: number; total: number; totalPages: number };
  } | null;
  headers: Headers;
}
interface Session {
  cookie: string;
  csrf: string;
}

let server: Server;
let base = "";
let origin = "";
let uploadRoot = "";
let closeDatabase: () => Promise<void>;
let admin: Session;
let editor: Session;
const adminPassword = randomBytes(12).toString("base64url") + "A1!";
const editorPassword = randomBytes(12).toString("base64url") + "B2!";
const suffix = randomUUID().slice(0, 8);

async function call(method: string, urlPath: string, options: { session?: Session; json?: Json; form?: FormData; csrf?: boolean; origin?: string } = {}): Promise<ApiResponse> {
  const headers: Record<string, string> = { Origin: options.origin ?? origin };
  if (options.session) headers.Cookie = options.session.cookie;
  if (options.session && options.csrf !== false && method !== "GET") headers["X-CSRF-Token"] = options.session.csrf;
  let body: BodyInit | undefined;
  if (options.form) body = options.form;
  else if (options.json) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.json);
  }
  const res = await fetch(base + urlPath, { method, headers, body });
  const text = await res.text();
  let parsed: ApiResponse["body"] = null;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }
  return { status: res.status, body: parsed, headers: res.headers };
}

async function login(email: string, password: string): Promise<Session> {
  const res = await call("POST", "/api/auth/login", { json: { email, password } });
  assert.equal(res.status, 200, `login failed: ${res.status}`);
  const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0];
  return { cookie, csrf: res.body!.data.csrfToken as string };
}

before(async () => {
  const dbConfig = {
    ...databaseConnectionOptions(process.env),
    database: TEST_DB,
    charset: "utf8mb4",
    timezone: "Z",
    multipleStatements: true,
  };

  // Fresh install path: base schema, then the migration runner, then the test users.
  const conn = await mysql.createConnection(dbConfig);
  try {
    const schema = await fs.readFile(path.resolve(backendRoot, "..", "database", "schema.sql"), "utf8");
    // Confirm the live connection is the test database before any DROP (SELECT DATABASE()).
    await assertConnectedDatabase(conn, TEST_DB);
    const [tables] = await conn.query<mysql.RowDataPacket[]>("SELECT table_name AS name FROM information_schema.tables WHERE table_schema = ?", [TEST_DB]);
    await conn.query("SET FOREIGN_KEY_CHECKS = 0");
    for (const table of tables) await conn.query(`DROP TABLE IF EXISTS \`${String(table.name).replace(/`/g, "")}\``);
    await conn.query("SET FOREIGN_KEY_CHECKS = 1");
    await conn.query(schema);
    await conn.query("SET time_zone = '+00:00'");
    const hashA = await bcrypt.hash(adminPassword, 12);
    const hashE = await bcrypt.hash(editorPassword, 12);
    await conn.query("INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, 'admin', 1)", [`Test Admin ${suffix}`, `admin-${suffix}@example.test`, hashA]);
    await conn.query("INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, 'editor', 1)", [`Test Editor ${suffix}`, `editor-${suffix}@example.test`, hashE]);
  } finally {
    await conn.end();
  }
  await run(process.execPath, ["--import", "tsx", "src/scripts/migrate.ts"], { cwd: backendRoot, env: process.env });

  uploadRoot = await fs.mkdtemp(path.join(os.tmpdir(), "bgx-test-uploads-"));
  process.env.UPLOAD_DIR = uploadRoot;

  const { createApp } = await import("../../src/app.js");
  const { env } = await import("../../src/config/env.js");
  const db = await import("../../src/config/database.js");
  closeDatabase = db.closeDatabase;
  origin = env.FRONTEND_URL;

  const app = createApp();
  server = await new Promise<Server>((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Server did not start");
  base = `http://127.0.0.1:${address.port}`;

  admin = await login(`admin-${suffix}@example.test`, adminPassword);
  editor = await login(`editor-${suffix}@example.test`, editorPassword);
});

after(async () => {
  await new Promise<void>((resolve) => server?.close(() => resolve()) ?? resolve());
  await closeDatabase?.();
  if (uploadRoot) await fs.rm(uploadRoot, { recursive: true, force: true });
});

describe("authentication", () => {
  it("rejects a wrong password with a generic message", async () => {
    const res = await call("POST", "/api/auth/login", { json: { email: `admin-${suffix}@example.test`, password: "not-the-password-at-all" } });
    assert.equal(res.status, 401);
    assert.equal(res.body?.message, "Invalid email or password");
  });

  it("sets an HttpOnly, SameSite=Strict session cookie and never returns the password hash", async () => {
    const res = await call("POST", "/api/auth/login", { json: { email: `admin-${suffix}@example.test`, password: adminPassword } });
    const setCookie = res.headers.get("set-cookie") ?? "";
    assert.match(setCookie, /bgx_session=/);
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Strict/i);
    assert.doesNotMatch(JSON.stringify(res.body), /password/i);
  });

  it("revokes the server-side session on logout", async () => {
    const throwaway = await login(`editor-${suffix}@example.test`, editorPassword);
    const before = await call("GET", "/api/auth/me", { session: throwaway });
    assert.equal(before.status, 200);
    const out = await call("POST", "/api/auth/logout", { session: throwaway });
    assert.equal(out.status, 200);
    const after = await call("GET", "/api/auth/me", { session: throwaway });
    assert.equal(after.status, 401);
  });
});

describe("request protection", () => {
  it("rejects a write without the CSRF header", async () => {
    const res = await call("POST", "/api/admin/tags", { session: admin, csrf: false, json: { name: `csrf-${suffix}` } });
    assert.equal(res.status, 403);
  });

  it("rejects a write from another origin", async () => {
    const res = await call("POST", "/api/admin/tags", { session: admin, origin: "https://evil.example", json: { name: `origin-${suffix}` } });
    assert.equal(res.status, 403);
  });
});

describe("blog content", () => {
  let blogId = 0;
  let blogSlug = "";
  let version = 0;

  it("sanitises content on save", async () => {
    const res = await call("POST", "/api/admin/blogs", {
      session: admin,
      json: { title: `Sanitised ${suffix}`, content: '<p onclick="x()">Hi</p><script>alert(1)</script><a href="javascript:alert(2)">bad</a>', status: "draft" },
    });
    assert.equal(res.status, 201);
    const content: string = res.body!.data.content;
    assert.doesNotMatch(content, /<script/i);
    assert.doesNotMatch(content, /javascript:/i);
    assert.doesNotMatch(content, /onclick/i);
    blogId = res.body!.data.id;
    blogSlug = res.body!.data.slug;
    version = res.body!.data.version;
  });

  it("keeps drafts out of the public API", async () => {
    const detail = await call("GET", `/api/blogs/${blogSlug}`);
    assert.equal(detail.status, 404);
  });

  it("refuses a stale save (expectedVersion from before another save)", async () => {
    const first = await call("PATCH", `/api/admin/blogs/${blogId}`, { session: admin, json: { title: `Edited once ${suffix}`, expectedVersion: version } });
    assert.equal(first.status, 200);
    assert.equal(first.body!.data.version, version + 1);
    const stale = await call("PATCH", `/api/admin/blogs/${blogId}`, { session: admin, json: { title: `Edited twice ${suffix}`, expectedVersion: version } });
    assert.equal(stale.status, 409);
  });

  it("bumps the version on tag-only changes so open editors notice them", async () => {
    const tag = await call("POST", "/api/admin/tags", { session: admin, json: { name: `vtag-${suffix}` } });
    const current = await call("GET", `/api/admin/blogs/${blogId}`, { session: admin });
    const v = current.body!.data.version as number;
    const res = await call("PATCH", `/api/admin/blogs/${blogId}`, { session: admin, json: { tagIds: [tag.body!.data.id], expectedVersion: v } });
    assert.equal(res.status, 200);
    assert.equal(res.body!.data.version, v + 1);
  });

  it("treats a bulk action as a change, so a stale editor cannot overwrite it", async () => {
    const created = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Bulk stale ${suffix}` } });
    const v = created.body!.data.version as number;
    const bulk = await call("POST", "/api/admin/blogs/bulk", { session: admin, json: { ids: [created.body!.data.id], action: "publish" } });
    assert.equal(bulk.status, 200);
    const stale = await call("PATCH", `/api/admin/blogs/${created.body!.data.id}`, { session: admin, json: { title: `Overwrite ${suffix}`, expectedVersion: v } });
    assert.equal(stale.status, 409);
  });

  it("rejects a duplicate slug with 409 instead of a server error", async () => {
    const first = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Slug one ${suffix}`, slug: `slug-dup-${suffix}` } });
    assert.equal(first.status, 201);
    const second = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Slug two ${suffix}`, slug: `slug-dup-${suffix}` } });
    assert.equal(second.status, 409);
  });

  it("publishes a past-dated post to the public API and hides a future-dated one", async () => {
    const past = await call("POST", "/api/admin/blogs", {
      session: admin,
      json: { title: `Past ${suffix}`, status: "published", publishedAt: "2020-01-01T09:00:00Z" },
    });
    assert.equal(past.status, 201);
    const future = await call("POST", "/api/admin/blogs", {
      session: admin,
      json: { title: `Future ${suffix}`, status: "published", publishedAt: "2999-01-01T09:00:00Z" },
    });
    assert.equal(future.status, 201);

    assert.equal((await call("GET", `/api/blogs/${past.body!.data.slug}`)).status, 200);
    assert.equal((await call("GET", `/api/blogs/${future.body!.data.slug}`)).status, 404);
  });
});

describe("roles", () => {
  it("lets an editor write content but not manage users", async () => {
    const write = await call("POST", "/api/admin/blogs", { session: editor, json: { title: `Editor post ${suffix}` } });
    assert.equal(write.status, 201);
    const users = await call("GET", "/api/admin/users", { session: editor });
    assert.equal(users.status, 403);
  });

  it("does not let the last active admin be demoted", async () => {
    const me = await call("GET", "/api/auth/me", { session: admin });
    const userId = me.body!.data.user.id;
    const res = await call("PATCH", `/api/admin/users/${userId}`, { session: admin, json: { role: "editor" } });
    assert.equal(res.status, 409);
  });
});

describe("media", () => {
  it("stores an uploaded PNG as WebP with a thumbnail and a private original", async () => {
    const png = await sharp({ create: { width: 64, height: 48, channels: 3, background: "#336699" } }).png().toBuffer();
    const form = new FormData();
    form.append("files", new Blob([new Uint8Array(png)], { type: "image/png" }), "photo.png");
    const res = await call("POST", "/api/admin/media/upload?purpose=blog", { session: admin, form });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    const item = res.body!.data[0];
    assert.equal(item.mediaType, "image");
    assert.match(item.url, /\/blogs\/.+\.webp$/);
    await fs.access(path.join(uploadRoot, "blogs", path.basename(item.url)));
    await fs.access(path.join(uploadRoot, "thumbnails", path.basename(item.thumbnailUrl)));
  });

  it("rejects SVG and HTML even when the file claims to be an image", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    const form = new FormData();
    form.append("files", new Blob([new Uint8Array(svg)], { type: "image/png" }), "evil.png");
    const res = await call("POST", "/api/admin/media/upload?purpose=blog", { session: admin, form });
    assert.equal(res.status, 415);
  });

  it("does not serve originals from the public uploads path", async () => {
    const res = await fetch(`${base}/uploads/originals/anything.png`);
    assert.equal(res.status, 404);
  });

  it("lists media and counts usage while a setting references an image", async () => {
    // Regression: the usage count compares settings values with media ids. A collation mix broke the
    // list only once a settings row referenced media, so this test sets one up explicitly.
    const png = await sharp({ create: { width: 32, height: 32, channels: 3, background: "#884422" } }).png().toBuffer();
    const form = new FormData();
    form.append("files", new Blob([new Uint8Array(png)], { type: "image/png" }), "logo.png");
    const upload = await call("POST", "/api/admin/media/upload?purpose=blog", { session: admin, form });
    assert.equal(upload.status, 201, JSON.stringify(upload.body));
    const id = Number(upload.body!.data[0].id);

    const set = await call("PATCH", "/api/admin/settings", { session: admin, json: { defaultLogoId: id } });
    assert.equal(set.status, 200, JSON.stringify(set.body));
    try {
      const list = await call("GET", `/api/admin/media?q=logo`, { session: admin });
      assert.equal(list.status, 200, JSON.stringify(list.body));
      const item = list.body!.data.find((m: { id: number }) => m.id === id);
      assert.ok(item, "uploaded logo is listed");
      assert.ok(item.usageCount >= 1, "usage count includes the settings reference");
    } finally {
      await call("PATCH", "/api/admin/settings", { session: admin, json: { defaultLogoId: null } });
    }
  });
});

describe("authors", () => {
  it("lets editors pick an author, with id and name only", async () => {
    const res = await call("GET", "/api/admin/authors", { session: editor });
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body!.data) && res.body!.data.length >= 2);
    for (const author of res.body!.data as Record<string, unknown>[]) {
      assert.deepEqual(Object.keys(author).sort(), ["id", "name"]);
    }
  });

  it("requires sign-in", async () => {
    const res = await call("GET", "/api/admin/authors");
    assert.equal(res.status, 401);
  });

  it("saves the chosen authorId for admins and refuses editors assigning another author", async () => {
    const me = await call("GET", "/api/auth/me", { session: editor });
    const editorId = me.body!.data.user.id as number;
    const adminMe = await call("GET", "/api/auth/me", { session: admin });
    const adminId = adminMe.body!.data.user.id as number;

    const byAdmin = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Author pick ${suffix}`, authorId: editorId } });
    assert.equal(byAdmin.status, 201, JSON.stringify(byAdmin.body));
    assert.equal(byAdmin.body!.data.author.id, editorId);

    const byEditor = await call("POST", "/api/admin/blogs", { session: editor, json: { title: `Editor author ${suffix}`, authorId: adminId } });
    assert.equal(byEditor.status, 403);
  });
});

describe("projects: ordering and versions", () => {
  const ids: number[] = [];

  it("creates three projects in a known order", async () => {
    for (const [index, order] of [[0, 10], [1, 20], [2, 30]] as const) {
      const res = await call("POST", "/api/admin/projects", { session: admin, json: { title: `Order ${index} ${suffix}`, displayOrder: order } });
      assert.equal(res.status, 201);
      ids.push(res.body!.data.id);
    }
  });

  it("saves a new order in one transaction and keeps it after a reload", async () => {
    const reversed = [ids[2], ids[0], ids[1]];
    const res = await call("PATCH", "/api/admin/projects/order", { session: editor, json: { ids: reversed } });
    assert.equal(res.status, 200);

    const list = await call("GET", `/api/admin/projects?q=${encodeURIComponent(`Order`)}&sort=display_order&order=asc&limit=100`, { session: admin });
    const mine = (list.body!.data as { id: number }[]).map((p) => p.id).filter((id) => ids.includes(id));
    assert.deepEqual(mine, reversed);
  });

  it("rejects duplicate ids and unknown projects", async () => {
    const dup = await call("PATCH", "/api/admin/projects/order", { session: admin, json: { ids: [ids[0], ids[0]] } });
    assert.equal(dup.status, 422);
    const missing = await call("PATCH", "/api/admin/projects/order", { session: admin, json: { ids: [ids[0], 999999999] } });
    assert.equal(missing.status, 404);
  });

  it("refuses a stale project save after a reorder", async () => {
    const current = await call("GET", `/api/admin/projects/${ids[0]}`, { session: admin });
    const v = current.body!.data.version as number;
    await call("PATCH", "/api/admin/projects/order", { session: admin, json: { ids: [ids[0], ids[1]] } });
    const stale = await call("PATCH", `/api/admin/projects/${ids[0]}`, { session: admin, json: { title: `Late ${suffix}`, expectedVersion: v } });
    assert.equal(stale.status, 409);
  });
});

describe("upload access", () => {
  let mediaUrl = "";
  let mediaThumb = "";
  let mediaId = 0;

  it("stores the upload under the configured folder and returns same-origin URLs", async () => {
    const png = await sharp({ create: { width: 40, height: 40, channels: 3, background: "#884422" } }).png().toBuffer();
    const form = new FormData();
    form.append("files", new Blob([new Uint8Array(png)], { type: "image/png" }), "access.png");
    const res = await call("POST", "/api/admin/media/upload?purpose=portfolio", { session: admin, form });
    assert.equal(res.status, 201);
    const item = res.body!.data[0];
    mediaUrl = item.url;
    mediaThumb = item.thumbnailUrl;
    mediaId = item.id;
    assert.match(mediaUrl, /^\/uploads\/portfolio\/[0-9a-f-]+\.webp$/);
    assert.match(mediaThumb, /^\/uploads\/thumbnails\/.+-thumb\.webp$/);
    assert.equal(mediaId > 0, true);
  });

  it("hides an unpublished image from anonymous requests", async () => {
    const res = await fetch(base + mediaUrl);
    assert.equal(res.status, 404);
  });

  it("serves the image to an admin session with private caching", async () => {
    const res = await fetch(base + mediaUrl, { headers: { Cookie: admin.cookie } });
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") ?? "", /image\/webp/);
    assert.match(res.headers.get("cache-control") ?? "", /private/);
  });

  it("shows the image publicly once a published project uses it, and never the originals", async () => {
    const project = await call("POST", "/api/admin/projects", { session: admin, json: { title: `Cover ${suffix}`, status: "published", coverImageId: mediaId } });
    assert.equal(project.status, 201);
    const res = await fetch(base + mediaUrl);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("cache-control") ?? "", /public/);
    assert.equal((await fetch(base + mediaThumb)).status, 200);

    const original = await fetch(`${base}/uploads/originals/${path.basename(mediaUrl)}`);
    assert.equal(original.status, 404);
    const traversal = await fetch(`${base}/uploads/portfolio/..%2F..%2Fpackage.json`);
    assert.equal(traversal.status, 404);
  });

  it("hides the image again once the only published user is unpublished", async () => {
    const projects = await call("GET", `/api/admin/projects?q=${encodeURIComponent(`Cover ${suffix}`)}`, { session: admin });
    const id = projects.body!.data[0].id as number;
    const unpublished = await call("POST", "/api/admin/projects/bulk", { session: admin, json: { ids: [id], action: "unpublish", confirmUnpublish: true } });
    assert.equal(unpublished.status, 200, JSON.stringify(unpublished.body));
    assert.equal((await fetch(base + mediaUrl)).status, 404);
  });
});

describe("public content API", () => {
  const category = `pub-cat-${suffix}`;
  const tagSlugName = `pub-tag-${suffix}`;
  let categoryId = 0;
  let tagId = 0;
  let featuredSlug = "";
  let plainSlug = "";
  let draftSlug = "";
  let futureSlug = "";
  let projectSlug = "";
  let serviceId = 0;

  before(async () => {
    const cat = await call("POST", "/api/admin/blog-categories", { session: admin, json: { name: category } });
    assert.equal(cat.status, 201, JSON.stringify(cat.body));
    categoryId = cat.body!.data.id;
    const tag = await call("POST", "/api/admin/tags", { session: admin, json: { name: tagSlugName } });
    tagId = tag.body!.data.id;
    const featured = await call("POST", "/api/admin/blogs", {
      session: admin,
      json: { title: `Featured public ${suffix}`, status: "published", isFeatured: true, categoryId, tagIds: [tagId], content: "<p>Body</p>", seoTitle: "SEO title", canonicalUrl: "https://example.com/post" },
    });
    featuredSlug = featured.body!.data.slug;
    const plain = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Plain public ${suffix}`, status: "published", categoryId } });
    plainSlug = plain.body!.data.slug;
    const draft = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Draft public ${suffix}`, categoryId } });
    draftSlug = draft.body!.data.slug;
    const future = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Future public ${suffix}`, status: "published", publishedAt: "2999-06-01T00:00:00Z", categoryId } });
    futureSlug = future.body!.data.slug;

    const svc = await call("POST", "/api/admin/services", { session: admin, json: { name: `Service ${suffix}` } });
    serviceId = svc.body!.data.id;
    const project = await call("POST", "/api/admin/projects", {
      session: admin,
      json: { title: `Public project ${suffix}`, status: "published", country: "Testland", projectYear: 2031, serviceIds: [serviceId], displayOrder: 5 },
    });
    projectSlug = project.body!.data.slug;
    await call("POST", "/api/admin/projects", { session: admin, json: { title: `Hidden project ${suffix}`, country: "Testland", projectYear: 2031, serviceIds: [serviceId] } });
  });

  it("lists only published, due blogs, and filters by category and tag", async () => {
    const byCategory = await call("GET", `/api/blogs?category=${category}`);
    const slugs = (byCategory.body!.data as { slug: string }[]).map((b) => b.slug);
    assert.ok(slugs.includes(featuredSlug) && slugs.includes(plainSlug));
    assert.ok(!slugs.includes(draftSlug) && !slugs.includes(futureSlug));

    const byTag = await call("GET", `/api/blogs?tag=${tagSlugName}`);
    assert.deepEqual((byTag.body!.data as { slug: string }[]).map((b) => b.slug), [featuredSlug]);
  });

  it("filters featured blogs and returns pagination metadata", async () => {
    const featured = await call("GET", `/api/blogs?category=${category}&featured=true`);
    assert.deepEqual((featured.body!.data as { slug: string }[]).map((b) => b.slug), [featuredSlug]);
    const paged = await call("GET", `/api/blogs?category=${category}&limit=1&page=1`);
    assert.equal(paged.body!.data.length, 1);
    assert.equal(paged.body!.pagination!.limit, 1);
    assert.ok(paged.body!.pagination!.total >= 2);
  });

  it("returns SEO fields and the public category list", async () => {
    const detail = await call("GET", `/api/blogs/${featuredSlug}`);
    assert.equal(detail.status, 200);
    assert.equal(detail.body!.data.seo.title, "SEO title");
    assert.equal(detail.body!.data.seo.canonicalUrl, "https://example.com/post");
    assert.doesNotMatch(JSON.stringify(detail.body), /password|csrf|email/i);
    const cats = await call("GET", "/api/blogs/categories");
    assert.ok((cats.body!.data as { slug: string }[]).some((c) => c.slug === category));
  });

  it("returns related blogs excluding the post itself", async () => {
    const related = await call("GET", `/api/blogs/${featuredSlug}/related`);
    assert.equal(related.status, 200);
    const slugs = (related.body!.data as { slug: string }[]).map((b) => b.slug);
    assert.ok(!slugs.includes(featuredSlug));
  });

  it("returns 404 for drafts, future posts and unknown slugs", async () => {
    assert.equal((await call("GET", `/api/blogs/${draftSlug}`)).status, 404);
    assert.equal((await call("GET", `/api/blogs/${futureSlug}`)).status, 404);
    assert.equal((await call("GET", "/api/blogs/does-not-exist-anywhere")).status, 404);
  });

  it("filters published projects by country, year and service, and hides unpublished ones", async () => {
    const byCountry = await call("GET", "/api/projects?country=Testland&year=2031");
    const titles = (byCountry.body!.data as { slug: string }[]).map((p) => p.slug);
    assert.ok(titles.includes(projectSlug));
    assert.equal(titles.length, 1);
    const byService = await call("GET", `/api/projects?service=service-${suffix.toLowerCase()}`);
    assert.equal(byService.status, 200);
    const detail = await call("GET", `/api/projects/${projectSlug}`);
    assert.equal(detail.status, 200);
    assert.equal(detail.body!.data.services.length, 1);
    assert.equal(serviceId > 0, true);
  });

  it("returns project filters and related projects", async () => {
    const filters = await call("GET", "/api/projects/filters");
    assert.ok((filters.body!.data.countries as string[]).includes("Testland"));
    assert.ok((filters.body!.data.years as number[]).includes(2031));
    const related = await call("GET", `/api/projects/${projectSlug}/related`);
    assert.equal(related.status, 200);
  });
});

describe("public content status: publish, unpublish, archive and slug changes", () => {
  // Raw answers for the public site: HEAD is what Proxy asks, GET is the detail the page renders.
  async function raw(method: string, urlPath: string) {
    const res = await fetch(base + urlPath, { method });
    return { status: res.status, text: method === "HEAD" ? "" : await res.text() };
  }

  it("blogs: 200 while published, 404 when unpublished, 200 again when republished, 404 when archived", async () => {
    const created = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Lifecycle blog ${suffix}`, status: "published" } });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    const { id, slug } = created.body!.data as { id: number; slug: string };
    assert.equal((await raw("HEAD", `/api/blogs/${slug}`)).status, 200);
    assert.equal((await raw("GET", `/api/blogs/${slug}`)).status, 200);

    let version = created.body!.data.version as number;
    const unpublish = await call("PATCH", `/api/admin/blogs/${id}`, { session: admin, json: { status: "draft", confirmUnpublish: true, expectedVersion: version } });
    assert.equal(unpublish.status, 200, JSON.stringify(unpublish.body));
    version = unpublish.body!.data.version as number;
    assert.equal((await raw("HEAD", `/api/blogs/${slug}`)).status, 404);
    assert.equal((await raw("GET", `/api/blogs/${slug}`)).status, 404);

    const republish = await call("PATCH", `/api/admin/blogs/${id}`, { session: admin, json: { status: "published", expectedVersion: version } });
    assert.equal(republish.status, 200, JSON.stringify(republish.body));
    version = republish.body!.data.version as number;
    assert.equal((await raw("HEAD", `/api/blogs/${slug}`)).status, 200);

    const archive = await call("PATCH", `/api/admin/blogs/${id}`, { session: admin, json: { status: "archived", confirmUnpublish: true, expectedVersion: version } });
    assert.equal(archive.status, 200, JSON.stringify(archive.body));
    assert.equal((await raw("HEAD", `/api/blogs/${slug}`)).status, 404);
    assert.equal((await raw("GET", `/api/blogs/${slug}`)).status, 404);
  });

  it("blogs: after a slug change the old slug is 404 and the new slug is 200", async () => {
    const created = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Slug blog ${suffix}`, status: "published" } });
    const { id, slug: oldSlug, version } = created.body!.data as { id: number; slug: string; version: number };
    const newSlug = `renamed-blog-${suffix}`;
    const renamed = await call("PATCH", `/api/admin/blogs/${id}`, { session: admin, json: { slug: newSlug, expectedVersion: version } });
    assert.equal(renamed.status, 200, JSON.stringify(renamed.body));
    assert.equal((await raw("HEAD", `/api/blogs/${oldSlug}`)).status, 404);
    assert.equal((await raw("HEAD", `/api/blogs/${newSlug}`)).status, 200);
  });

  it("projects: 200 while published, 404 when unpublished or archived, 200 again when republished", async () => {
    const created = await call("POST", "/api/admin/projects", { session: admin, json: { title: `Lifecycle project ${suffix}`, status: "published", country: "Testland", projectYear: 2032 } });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    const { id, slug } = created.body!.data as { id: number; slug: string };
    assert.equal((await raw("HEAD", `/api/projects/${slug}`)).status, 200);

    let version = created.body!.data.version as number;
    const unpublish = await call("PATCH", `/api/admin/projects/${id}`, { session: admin, json: { status: "draft", confirmUnpublish: true, expectedVersion: version } });
    assert.equal(unpublish.status, 200, JSON.stringify(unpublish.body));
    version = unpublish.body!.data.version as number;
    assert.equal((await raw("HEAD", `/api/projects/${slug}`)).status, 404);
    assert.equal((await raw("GET", `/api/projects/${slug}`)).status, 404);

    const republish = await call("PATCH", `/api/admin/projects/${id}`, { session: admin, json: { status: "published", expectedVersion: version } });
    assert.equal(republish.status, 200, JSON.stringify(republish.body));
    version = republish.body!.data.version as number;
    assert.equal((await raw("HEAD", `/api/projects/${slug}`)).status, 200);

    const archive = await call("PATCH", `/api/admin/projects/${id}`, { session: admin, json: { status: "archived", confirmUnpublish: true, expectedVersion: version } });
    assert.equal(archive.status, 200, JSON.stringify(archive.body));
    assert.equal((await raw("HEAD", `/api/projects/${slug}`)).status, 404);
    assert.equal((await raw("GET", `/api/projects/${slug}`)).status, 404);
  });

  it("projects: after a slug change the old slug is 404 and the new slug is 200", async () => {
    const created = await call("POST", "/api/admin/projects", { session: admin, json: { title: `Slug project ${suffix}`, status: "published", country: "Testland", projectYear: 2032 } });
    const { id, slug: oldSlug, version } = created.body!.data as { id: number; slug: string; version: number };
    const newSlug = `renamed-project-${suffix}`;
    const renamed = await call("PATCH", `/api/admin/projects/${id}`, { session: admin, json: { slug: newSlug, expectedVersion: version } });
    assert.equal(renamed.status, 200, JSON.stringify(renamed.body));
    assert.equal((await raw("HEAD", `/api/projects/${oldSlug}`)).status, 404);
    assert.equal((await raw("HEAD", `/api/projects/${newSlug}`)).status, 200);
  });

  it("unknown and malformed slugs are never 200, and HEAD never sends a body", async () => {
    const unknown = await raw("HEAD", "/api/blogs/does-not-exist-anywhere");
    assert.equal(unknown.status, 404);
    const malformed = await raw("HEAD", "/api/projects/Not%20A%20Slug!");
    // 422 is the API's slug validation answer; the Proxy treats it as missing.
    assert.ok([400, 404, 422].includes(malformed.status), `malformed slug answered ${malformed.status}`);
    const body = await raw("GET", "/api/projects/does-not-exist-anywhere");
    assert.equal(body.status, 404);
  });
});

describe("public project order", () => {
  it("lists published projects by display order, and keeps unpublished ones out", async () => {
    const country = `Orderland ${suffix}`;
    const later = await call("POST", "/api/admin/projects", { session: admin, json: { title: `Order later ${suffix}`, status: "published", country, displayOrder: 20 } });
    const earlier = await call("POST", "/api/admin/projects", { session: admin, json: { title: `Order earlier ${suffix}`, status: "published", country, displayOrder: 10 } });
    const hidden = await call("POST", "/api/admin/projects", { session: admin, json: { title: `Order hidden ${suffix}`, country, displayOrder: 1 } });
    assert.equal(later.status, 201, JSON.stringify(later.body));
    assert.equal(earlier.status, 201, JSON.stringify(earlier.body));
    assert.equal(hidden.status, 201, JSON.stringify(hidden.body));

    const res = await call("GET", `/api/projects?country=${encodeURIComponent(country)}`);
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const titles = res.body!.data.map((p: { title: string }) => p.title);
    assert.deepEqual(titles, [`Order earlier ${suffix}`, `Order later ${suffix}`]);
  });
});

describe("account security", () => {
  const newPassword = () => randomBytes(12).toString("base64url") + "A1!";

  async function createEditor(label: string) {
    const email = `${label}-${suffix}@example.test`;
    const password = newPassword();
    const res = await call("POST", "/api/admin/users", { session: admin, json: { name: `${label} ${suffix}`, email, role: "editor", password } });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    return { id: Number(res.body!.data.id), email, password };
  }

  it("signs out other sessions after a password change and keeps the current one", async () => {
    const user = await createEditor("pwchange");
    const first = await login(user.email, user.password);
    const second = await login(user.email, user.password);
    const next = newPassword();
    const changed = await call("PATCH", "/api/auth/password", { session: first, json: { currentPassword: user.password, newPassword: next } });
    assert.equal(changed.status, 200, JSON.stringify(changed.body));
    assert.equal((await call("GET", "/api/auth/me", { session: second })).status, 401);
    assert.equal((await call("GET", "/api/auth/me", { session: first })).status, 200);
    assert.equal((await call("POST", "/api/auth/login", { json: { email: user.email, password: user.password } })).status, 401);
    assert.equal((await call("POST", "/api/auth/login", { json: { email: user.email, password: next } })).status, 200);
  });

  it("signs a disabled user out at once and blocks new logins", async () => {
    const user = await createEditor("disabled");
    const session = await login(user.email, user.password);
    const off = await call("PATCH", `/api/admin/users/${user.id}`, { session: admin, json: { isActive: false } });
    assert.equal(off.status, 200, JSON.stringify(off.body));
    assert.equal((await call("GET", "/api/auth/me", { session })).status, 401);
    assert.equal((await call("POST", "/api/auth/login", { json: { email: user.email, password: user.password } })).status, 401);
  });
});

describe("media references and deletion", () => {
  it("refuses to delete a file that content uses, then deletes it once nothing references it", async () => {
    const png = await sharp({ create: { width: 40, height: 40, channels: 3, background: "#225588" } }).png().toBuffer();
    const form = new FormData();
    form.append("files", new Blob([new Uint8Array(png)], { type: "image/png" }), "referenced.png");
    const up = await call("POST", "/api/admin/media/upload?purpose=blog", { session: admin, form });
    assert.equal(up.status, 201, JSON.stringify(up.body));
    const mediaId = Number(up.body!.data[0].id);

    const blog = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Referenced ${suffix}`, featuredImageId: mediaId } });
    assert.equal(blog.status, 201, JSON.stringify(blog.body));

    const blocked = await call("DELETE", `/api/admin/media/${mediaId}`, { session: admin });
    assert.equal(blocked.status, 409);
    assert.match(String(blocked.body?.message), /used in 1 place/);

    const released = await call("PATCH", `/api/admin/blogs/${blog.body!.data.id}`, { session: admin, json: { featuredImageId: null } });
    assert.equal(released.status, 200, JSON.stringify(released.body));
    assert.equal((await call("DELETE", `/api/admin/media/${mediaId}`, { session: admin })).status, 200);
    assert.equal((await call("GET", `/api/admin/media/${mediaId}`, { session: admin })).status, 404);
  });
});

describe("taxonomy deletion and reassignment", () => {
  it("blocks deleting a category in use, then moves its blogs to the chosen replacement", async () => {
    const from = await call("POST", "/api/admin/blog-categories", { session: admin, json: { name: `From ${suffix}`, slug: `from-${suffix}` } });
    const to = await call("POST", "/api/admin/blog-categories", { session: admin, json: { name: `To ${suffix}`, slug: `to-${suffix}` } });
    assert.equal(from.status, 201, JSON.stringify(from.body));
    assert.equal(to.status, 201, JSON.stringify(to.body));
    const fromId = Number(from.body!.data.id);
    const toId = Number(to.body!.data.id);

    const blog = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Moved ${suffix}`, categoryId: fromId } });
    assert.equal(blog.status, 201, JSON.stringify(blog.body));

    assert.equal((await call("DELETE", `/api/admin/blog-categories/${fromId}`, { session: admin })).status, 409);
    const moved = await call("DELETE", `/api/admin/blog-categories/${fromId}?reassignTo=${toId}`, { session: admin });
    assert.equal(moved.status, 200, JSON.stringify(moved.body));

    const after = await call("GET", `/api/admin/blogs/${blog.body!.data.id}`, { session: admin });
    assert.equal(after.body!.data.categoryId, toId);
  });
});

describe("blog list sorting, filters and pagination", () => {
  it("sorts by title, pages through results and combines filters", async () => {
    const cat = await call("POST", "/api/admin/blog-categories", { session: admin, json: { name: `List ${suffix}`, slug: `list-${suffix}` } });
    assert.equal(cat.status, 201, JSON.stringify(cat.body));
    const categoryId = Number(cat.body!.data.id);
    for (const [title, status] of [["Charlie", "draft"], ["Alpha", "published"], ["Bravo", "draft"]]) {
      const r = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `${title} list ${suffix}`, status, categoryId } });
      assert.equal(r.status, 201, JSON.stringify(r.body));
    }
    const titles = (res: ApiResponse) => res.body!.data.map((b: { title: string }) => b.title);

    const page1 = await call("GET", `/api/admin/blogs?categoryId=${categoryId}&sort=title&order=asc&limit=2&page=1`, { session: admin });
    assert.equal(page1.status, 200, JSON.stringify(page1.body));
    assert.deepEqual(titles(page1), [`Alpha list ${suffix}`, `Bravo list ${suffix}`]);
    assert.equal(page1.body!.pagination!.total, 3);
    assert.equal(page1.body!.pagination!.totalPages, 2);

    const page2 = await call("GET", `/api/admin/blogs?categoryId=${categoryId}&sort=title&order=asc&limit=2&page=2`, { session: admin });
    assert.deepEqual(titles(page2), [`Charlie list ${suffix}`]);

    const desc = await call("GET", `/api/admin/blogs?categoryId=${categoryId}&sort=title&order=desc&limit=1`, { session: admin });
    assert.deepEqual(titles(desc), [`Charlie list ${suffix}`]);

    const drafts = await call("GET", `/api/admin/blogs?categoryId=${categoryId}&status=draft&q=${encodeURIComponent(suffix)}`, { session: admin });
    assert.equal(drafts.body!.pagination!.total, 2);
    assert.ok(titles(drafts).every((t: string) => !t.startsWith("Alpha")), "published item excluded by status filter");
  });
});

describe("dashboard totals", () => {
  it("matches counts and storage read directly from the database", async () => {
    const res = await call("GET", "/api/admin/dashboard/stats", { session: admin });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const conn = await mysql.createConnection({ ...databaseConnectionOptions(process.env), database: TEST_DB, timezone: "Z" });
    try {
      const [[row]] = await conn.query<mysql.RowDataPacket[]>(
        `SELECT (SELECT COUNT(*) FROM blogs) AS blogs,
                (SELECT COUNT(*) FROM blogs WHERE status = 'published') AS publishedBlogs,
                (SELECT COUNT(*) FROM blogs WHERE status = 'draft') AS draftBlogs,
                (SELECT COUNT(*) FROM media) AS mediaFiles,
                (SELECT COALESCE(SUM(file_size + COALESCE(original_size, 0)), 0) FROM media) AS storageBytes`,
      );
      const totals = res.body!.data.totals;
      assert.equal(totals.blogs, Number(row.blogs));
      assert.equal(totals.publishedBlogs, Number(row.publishedBlogs));
      assert.equal(totals.draftBlogs, Number(row.draftBlogs));
      assert.equal(totals.mediaFiles, Number(row.mediaFiles));
      assert.equal(totals.storageBytes, Number(row.storageBytes));
    } finally {
      await conn.end();
    }
  });
});

describe("projects: a failed save changes nothing", () => {
  it("keeps the title and version when the gallery or service references are invalid", async () => {
    const created = await call("POST", "/api/admin/projects", { session: admin, json: { title: `Atomic ${suffix}` } });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    const id = Number(created.body!.data.id);
    const version = Number(created.body!.data.version);

    const badGallery = await call("PATCH", `/api/admin/projects/${id}`, {
      session: admin,
      json: { title: `Changed ${suffix}`, expectedVersion: version, gallery: [{ mediaId: 999999999, caption: "missing" }] },
    });
    assert.ok(badGallery.status >= 400 && badGallery.status < 500, `expected a client error, got ${badGallery.status}`);

    const badService = await call("PATCH", `/api/admin/projects/${id}`, {
      session: admin,
      json: { title: `Changed ${suffix}`, expectedVersion: version, serviceIds: [999999999] },
    });
    assert.ok(badService.status >= 400 && badService.status < 500, `expected a client error, got ${badService.status}`);

    const current = await call("GET", `/api/admin/projects/${id}`, { session: admin });
    assert.equal(current.body!.data.title, `Atomic ${suffix}`);
    assert.equal(Number(current.body!.data.version), version);
  });
});

describe("published content is never unpublished by accident", () => {
  it("keeps a published blog published on a normal update and refuses an unconfirmed unpublish", async () => {
    const created = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Live post ${suffix}`, status: "published" } });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    const id = Number(created.body!.data.id);
    const version = Number(created.body!.data.version);

    const normal = await call("PATCH", `/api/admin/blogs/${id}`, { session: admin, json: { excerpt: "Edited", expectedVersion: version } });
    assert.equal(normal.status, 200, JSON.stringify(normal.body));
    assert.equal(normal.body!.data.status, "published");

    const refused = await call("PATCH", `/api/admin/blogs/${id}`, { session: admin, json: { status: "draft", expectedVersion: normal.body!.data.version } });
    assert.equal(refused.status, 422);
    assert.equal(refused.body!.errors?.[0]?.field, "status");
    assert.equal((await call("GET", `/api/admin/blogs/${id}`, { session: admin })).body!.data.status, "published");

    const confirmed = await call("PATCH", `/api/admin/blogs/${id}`, { session: admin, json: { status: "draft", confirmUnpublish: true, expectedVersion: normal.body!.data.version } });
    assert.equal(confirmed.status, 200, JSON.stringify(confirmed.body));
    assert.equal(confirmed.body!.data.status, "draft");
    const publicRes = await call("GET", `/api/blogs/${created.body!.data.slug}`);
    assert.equal(publicRes.status, 404, "unpublished blog leaves the public site");
  });

  it("still refuses a stale save on a published blog", async () => {
    const created = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Stale live ${suffix}`, status: "published" } });
    const id = Number(created.body!.data.id);
    const stale = await call("PATCH", `/api/admin/blogs/${id}`, { session: admin, json: { excerpt: "Old tab", expectedVersion: 999 } });
    assert.equal(stale.status, 409);
    assert.equal((await call("GET", `/api/admin/blogs/${id}`, { session: admin })).body!.data.status, "published");
  });

  it("refuses an unconfirmed bulk unpublish or archive, and accepts the confirmed one", async () => {
    const created = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Bulk live ${suffix}`, status: "published" } });
    const id = Number(created.body!.data.id);
    const refused = await call("POST", "/api/admin/blogs/bulk", { session: admin, json: { ids: [id], action: "unpublish" } });
    assert.equal(refused.status, 422);
    assert.equal((await call("GET", `/api/admin/blogs/${id}`, { session: admin })).body!.data.status, "published");
    const archivedRefused = await call("POST", "/api/admin/blogs/bulk", { session: admin, json: { ids: [id], action: "archive" } });
    assert.equal(archivedRefused.status, 422);
    const ok = await call("POST", "/api/admin/blogs/bulk", { session: admin, json: { ids: [id], action: "unpublish", confirmUnpublish: true } });
    assert.equal(ok.status, 200, JSON.stringify(ok.body));
    assert.equal((await call("GET", `/api/admin/blogs/${id}`, { session: admin })).body!.data.status, "draft");
  });

  it("applies the same rules to portfolio projects", async () => {
    const created = await call("POST", "/api/admin/projects", { session: admin, json: { title: `Live project ${suffix}`, status: "published" } });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    const id = Number(created.body!.data.id);
    const normal = await call("PATCH", `/api/admin/projects/${id}`, { session: admin, json: { summary: "Edited", expectedVersion: created.body!.data.version } });
    assert.equal(normal.status, 200, JSON.stringify(normal.body));
    assert.equal(normal.body!.data.status, "published");
    assert.equal((await call("PATCH", `/api/admin/projects/${id}`, { session: admin, json: { status: "archived", expectedVersion: normal.body!.data.version } })).status, 422);
    const bulk = await call("POST", "/api/admin/projects/bulk", { session: admin, json: { ids: [id], action: "archive" } });
    assert.equal(bulk.status, 422);
    const confirmed = await call("POST", "/api/admin/projects/bulk", { session: admin, json: { ids: [id], action: "archive", confirmUnpublish: true } });
    assert.equal(confirmed.status, 200, JSON.stringify(confirmed.body));
  });
});

describe("dashboard reflects real operations", () => {
  it("reports disk usage separately from the database-tracked total", async () => {
    const res = await call("GET", "/api/admin/dashboard/stats", { session: admin });
    assert.equal(res.status, 200);
    const totals = res.body!.data.totals;
    assert.ok(Number.isInteger(totals.diskFiles) && totals.diskFiles >= 0, "diskFiles is a count");
    assert.ok(Number.isFinite(totals.diskBytes) && totals.diskBytes >= 0, "diskBytes is a size");
    assert.ok(Number.isFinite(totals.storageBytes), "storageBytes still reports the database total");
  });

  it("recent activity lists the operations just performed", async () => {
    const created = await call("POST", "/api/admin/blogs", { session: admin, json: { title: `Activity ${suffix}` } });
    assert.equal(created.status, 201);
    const id = created.body!.data.id as number;
    assert.equal((await call("DELETE", `/api/admin/blogs/${id}`, { session: admin })).status, 200);

    const stats = await call("GET", "/api/admin/dashboard/stats", { session: admin });
    const activity = stats.body!.data.recentActivity as { action: string; entityId: string | null }[];
    // The feed returns entity ids as strings.
    assert.ok(activity.some((item) => item.action === "blog.created" && item.entityId === String(id)), "creation is listed");
    assert.ok(activity.some((item) => item.action === "blog.deleted" && item.entityId === String(id)), "deletion is listed");
  });
});

describe("static page SEO", () => {
  let imageId = 0;
  let imageUrl = "";
  let homeVersion = 0;

  it("lists the registered static pages, with planned pages marked", async () => {
    const res = await call("GET", "/api/admin/seo/pages", { session: admin });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const pages = res.body!.data as { pageKey: string; status: string; path: string }[];
    const home = pages.find((p) => p.pageKey === "home");
    assert.ok(home, "homepage is registered");
    assert.equal(home.status, "active");
    assert.equal(home.path, "/");
    assert.equal(pages.find((p) => p.pageKey === "about")?.status, "active", "About is an active page");
    const careers = pages.find((p) => p.pageKey === "careers");
    assert.equal(careers?.status, "planned");
    assert.equal(careers?.path, "/careers");
  });

  it("refuses anonymous users and editors", async () => {
    assert.equal((await call("GET", "/api/admin/seo/pages")).status, 401);
    assert.equal((await call("GET", "/api/admin/seo/pages", { session: editor })).status, 403);
    assert.equal((await call("PATCH", "/api/admin/seo/pages/home", { session: editor, json: { expectedVersion: 0, metaTitle: "Nope" } })).status, 403);
    assert.equal((await call("DELETE", "/api/admin/seo/pages/home?expectedVersion=0", { session: editor })).status, 403);
  });

  it("syncs the page manifest for seo:manage only, and reports what changed", async () => {
    assert.equal((await call("POST", "/api/admin/seo/pages/sync")).status, 401);
    assert.equal((await call("POST", "/api/admin/seo/pages/sync", { session: editor })).status, 403);

    const res = await call("POST", "/api/admin/seo/pages/sync", { session: admin });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const data = res.body!.data as { summary: { active: number; added: string[]; removed: string[] }; pages: { pageKey: string }[] };
    assert.equal(data.summary.active, 8, "the homepage, About, Contact, Events, Insights, Projects, Project Delivery and Services are active");
    assert.deepEqual(data.summary.removed, [], "nothing disappeared from the manifest");
    assert.ok(data.pages.some((p) => p.pageKey === "home"), "the list still has the homepage");
  });

  it("returns 404 for keys that are not in the registry", async () => {
    assert.equal((await call("GET", "/api/admin/seo/pages/no-such-page", { session: admin })).status, 404);
    assert.equal((await call("GET", "/api/seo/pages/no-such-page")).status, 404);
  });

  it("saves overrides with a version and rejects a stale save", async () => {
    const res = await call("PATCH", "/api/admin/seo/pages/home", {
      session: admin,
      json: { expectedVersion: 0, metaTitle: `Home ${suffix}`, metaDescription: "Edited description", robotsIndex: false },
    });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body!.data.version, 1);
    assert.equal(res.body!.data.overrides.metaTitle, `Home ${suffix}`);
    homeVersion = 1;

    const stale = await call("PATCH", "/api/admin/seo/pages/home", { session: admin, json: { expectedVersion: 0, metaTitle: "Stale" } });
    assert.equal(stale.status, 409);
    assert.match(String(stale.body?.message), /changed in another session/);
  });

  it("serves saved metadata publicly, falling back to code defaults for empty fields", async () => {
    const res = await call("GET", "/api/seo/pages/home");
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const data = res.body!.data;
    assert.equal(data.title, `Home ${suffix}`);
    assert.equal(data.description, "Edited description");
    assert.equal(data.robots.index, false, "noindex is served");
    assert.equal(data.robots.follow, true, "follow falls back to the default");
    assert.equal(data.openGraph.title, `Home ${suffix}`, "Open Graph title falls back to the page title");
    assert.equal(data.twitter.cardType, "summary", "no image, so a small card");
    assert.equal(data.canonicalUrl, null);
    assert.doesNotMatch(JSON.stringify(data), /updatedBy|updated_by|email|password/i, "no internal user details");
  });

  it("does not serve planned pages publicly, and keeps the shells out of the sitemap", async () => {
    assert.equal((await call("GET", "/api/seo/pages/careers")).status, 404);
    const list = await call("GET", "/api/seo/pages");
    assert.equal(list.status, 200);
    const rows = list.body!.data as { pageKey: string; sitemapEligible: boolean }[];
    assert.deepEqual(rows.map((p) => p.pageKey).sort(), ["about", "blog", "contact", "events", "home", "portfolio", "project-delivery", "services"]);
    // Pages awaiting approval are noindex, so they are never sitemap-eligible.
    for (const key of ["about", "blog", "contact", "events", "portfolio", "project-delivery", "services"]) {
      assert.equal(rows.find((p) => p.pageKey === key)?.sitemapEligible, false, `${key} is not in the sitemap`);
    }
  });

  it("refuses canonical overrides until the production origin is configured", async () => {
    const res = await call("PATCH", "/api/admin/seo/pages/home", {
      session: admin,
      json: { expectedVersion: homeVersion, canonicalUrl: "https://example.test/" },
    });
    assert.equal(res.status, 422);
    assert.match(JSON.stringify(res.body?.errors), /PUBLIC_SITE_URL/);
  });

  it("accepts only images that exist as social images", async () => {
    const res = await call("PATCH", "/api/admin/seo/pages/home", { session: admin, json: { expectedVersion: homeVersion, ogImageId: 987654 } });
    assert.equal(res.status, 422);
  });

  it("protects a social image that a page uses from deletion", async () => {
    const png = await sharp({ create: { width: 48, height: 48, channels: 3, background: "#4a7d3c" } }).png().toBuffer();
    const form = new FormData();
    form.append("files", new Blob([new Uint8Array(png)], { type: "image/png" }), "social.png");
    const up = await call("POST", "/api/admin/media/upload?purpose=portfolio", { session: admin, form });
    assert.equal(up.status, 201, JSON.stringify(up.body));
    imageId = Number(up.body!.data[0].id);
    imageUrl = String(up.body!.data[0].url);

    const set = await call("PATCH", "/api/admin/seo/pages/home", {
      session: admin,
      json: { expectedVersion: homeVersion, ogImageId: imageId, twitterCardType: "summary_large_image" },
    });
    assert.equal(set.status, 200, JSON.stringify(set.body));
    homeVersion = set.body!.data.version;

    const blocked = await call("DELETE", `/api/admin/media/${imageId}`, { session: admin });
    assert.equal(blocked.status, 409);
    assert.match(String(blocked.body?.message), /used in 1 place/);

    const pub = await call("GET", "/api/seo/pages/home");
    assert.equal(pub.body!.data.openGraph.image.url, imageUrl, "the public page serves the same image URL");
    assert.equal(pub.body!.data.twitter.cardType, "summary_large_image");
  });

  it("resets to defaults with the current version and refuses a stale reset", async () => {
    const stale = await call("DELETE", "/api/admin/seo/pages/home?expectedVersion=0", { session: admin });
    assert.equal(stale.status, 409);

    const reset = await call("DELETE", `/api/admin/seo/pages/home?expectedVersion=${homeVersion}`, { session: admin });
    assert.equal(reset.status, 200, JSON.stringify(reset.body));
    assert.equal(reset.body!.data.hasOverrides, false);
    assert.equal(reset.body!.data.version, 0);

    const pub = await call("GET", "/api/seo/pages/home");
    assert.equal(pub.body!.data.title, "Bimgrafx", "back to the code default");
    assert.equal(pub.body!.data.robots.index, true);
    assert.equal(pub.body!.data.openGraph.image, null);

    // The image is released, so it can now be deleted.
    assert.equal((await call("DELETE", `/api/admin/media/${imageId}`, { session: admin })).status, 200);
  });

  it("records SEO saves and resets in the activity log without storing values", async () => {
    const updated = await call("GET", "/api/admin/activity?action=seo.updated", { session: admin });
    const reset = await call("GET", "/api/admin/activity?action=seo.reset", { session: admin });
    const updatedItems = updated.body!.data as { entityId: string | null; summary: string | null }[];
    const resetItems = reset.body!.data as { entityId: string | null }[];
    assert.ok(updatedItems.some((i) => i.entityId === "home"), "save is logged");
    assert.ok(resetItems.some((i) => i.entityId === "home"), "reset is logged");
    // The summaries name the fields that changed. The values written in the earlier save must not appear.
    assert.doesNotMatch(JSON.stringify(updatedItems), /Edited description/, "field values are not logged");
    assert.doesNotMatch(JSON.stringify(updatedItems), new RegExp(`Home ${suffix}`), "field values are not logged");
  });

  it("validates the search-engine verification tokens and serves them publicly", async () => {
    const bad = await call("PATCH", "/api/admin/settings", { session: admin, json: { googleSiteVerification: '<meta name="google-site-verification" content="x">' } });
    assert.equal(bad.status, 422);

    const good = await call("PATCH", "/api/admin/settings", {
      session: admin,
      json: { googleSiteVerification: "abcdefgh_ijklmnop-123", bingSiteVerification: "BING_CODE_12345678" },
    });
    assert.equal(good.status, 200, JSON.stringify(good.body));
    const pub = await call("GET", "/api/settings");
    assert.equal(pub.body!.data.googleSiteVerification, "abcdefgh_ijklmnop-123");
    assert.equal(pub.body!.data.bingSiteVerification, "BING_CODE_12345678");

    await call("PATCH", "/api/admin/settings", { session: admin, json: { googleSiteVerification: null, bingSiteVerification: null } });
  });
});
