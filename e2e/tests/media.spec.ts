import fs from "node:fs";
import path from "node:path";
import { ADMIN_STATE, API_ORIGIN, SAMPLE_IMAGE } from "../support/paths";
import { expect, test } from "../support/fixtures";

test.use({ storageState: ADMIN_STATE });

const uploadDir = process.env.E2E_UPLOAD_DIR ?? "";
const suffix = Date.now().toString(36);
const fileName = `e2e-media-${suffix}.png`;

function listFiles(folder: string): string[] {
  const dir = path.join(uploadDir, folder);
  return fs.existsSync(dir) ? fs.readdirSync(dir) : [];
}

test("the media library opens at /admin/media with the expected controls", async ({ page }) => {
  await page.goto("/admin/media");
  await expect(page.getByRole("heading", { name: "Media Library", level: 1 })).toBeVisible();
  await expect(page.getByLabel("Search media")).toBeVisible();
  await expect(page.getByRole("button", { name: "Upload files" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Grid view" })).toBeVisible();
  await expect(page.getByRole("button", { name: "List view" })).toBeVisible();
});

test("uploading an image stores it on disk, shows a thumbnail and serves the public WebP", async ({ page, watch }) => {
  await page.goto("/admin/media");
  await page.getByRole("button", { name: "Upload files" }).first().click();
  // The first upload zone is the blog panel, which accepts images.
  await page.getByLabel("Choose files to upload").first().setInputFiles({ name: fileName, mimeType: "image/png", buffer: fs.readFileSync(SAMPLE_IMAGE) });
  await expect(page.getByText(fileName).first()).toBeVisible({ timeout: 30_000 });

  // Files are written under the configured upload folder: a WebP, its thumbnail, and a private original.
  await expect.poll(() => listFiles("blogs").some((f) => f.endsWith(".webp"))).toBe(true);
  await expect.poll(() => listFiles("thumbnails").some((f) => f.endsWith("-thumb.webp"))).toBe(true);
  expect(listFiles("originals").length).toBeGreaterThan(0);

  // The API returns same-origin paths, and the public URL serves the WebP.
  const search = await page.request.get(`/api/admin/media?q=${encodeURIComponent(fileName)}`);
  const body = (await search.json()) as { data: { id: number; url: string; thumbnailUrl: string | null }[] };
  const item = body.data[0];
  expect(item.url.startsWith("/uploads/blogs/")).toBe(true);
  expect(item.thumbnailUrl?.startsWith("/uploads/thumbnails/")).toBe(true);

  watch.allow(/\/uploads\/.*/, 200);
  const publicRes = await page.request.get(item.url);
  expect(publicRes.status()).toBe(200);
  expect(publicRes.headers()["content-type"]).toContain("image/webp");

  // Thumbnails render in the admin grid (next/image pointing at /uploads).
  const thumb = page.locator(`img[src*="${item.thumbnailUrl}"]`).first();
  await expect(thumb).toBeVisible();
  await expect.poll(() => thumb.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

  // Originals are never served publicly, even to an anonymous client.
  const originalName = listFiles("originals")[0];
  const anonymous = await fetch(`${API_ORIGIN}/uploads/originals/${originalName}`);
  expect(anonymous.status).toBe(404);
});

test("search filters the list and the empty state explains no matches", async ({ page }) => {
  await page.goto("/admin/media");
  await page.getByLabel("Search media").fill(fileName);
  await expect(page.getByText(fileName).first()).toBeVisible();
  await page.getByLabel("Search media").fill(`no-such-file-${suffix}`);
  await expect(page.getByText(fileName)).toHaveCount(0);
});

test("deleting an unused file removes it from the list and from the API", async ({ page }) => {
  await page.goto("/admin/media");
  await page.getByRole("button", { name: "List view" }).click();
  await page.getByLabel("Search media").fill(fileName);
  const row = page.getByRole("row").filter({ hasText: fileName });
  await expect(row).toHaveCount(1);
  const id = Number(((await (await page.request.get(`/api/admin/media?q=${encodeURIComponent(fileName)}`)).json()) as { data: { id: number }[] }).data[0].id);
  await row.locator('button[aria-label="Delete media"]').click();
  // Wait for the DELETE itself: while the confirm dialog is open the page is hidden from role queries.
  const [deleted] = await Promise.all([
    page.waitForResponse((r) => r.request().method() === "DELETE" && r.url().includes(`/api/admin/media/${id}`)),
    page.getByRole("button", { name: "Delete file" }).click(),
  ]);
  expect(deleted.status()).toBe(200);
  await expect(page.getByRole("row").filter({ hasText: fileName })).toHaveCount(0);
  const check = await page.request.get(`/api/admin/media/${id}`);
  expect(check.status()).toBe(404);
});
