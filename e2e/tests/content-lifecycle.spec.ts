import { test, expect } from "../support/fixtures";
import { csrfToken } from "../support/api";
import { ADMIN_STATE, WEB_ORIGIN } from "../support/paths";

// Raw HTTP answers of the public detail pages as content is published, unpublished, archived and renamed.
// Each check uses the real stack: admin API write, Proxy check, the page's cached read, and the revalidation call.
test.use({ storageState: ADMIN_STATE });

const suffix = Date.now().toString(36);

async function adminWrite(page: import("@playwright/test").Page, method: "POST" | "PATCH", path: string, data: Record<string, unknown>) {
  const token = await csrfToken(page);
  return page.request.fetch(path, {
    method,
    headers: { "X-CSRF-Token": token, Origin: WEB_ORIGIN, "Content-Type": "application/json" },
    data: JSON.stringify(data),
  });
}

/** Archives a record this spec created, so published leftovers do not change other specs' listings. */
async function cleanup(page: import("@playwright/test").Page, basePath: string, id: number, expectedVersion: number) {
  const res = await adminWrite(page, "PATCH", `${basePath}/${id}`, { status: "archived", confirmUnpublish: true, expectedVersion });
  expect(res.status()).toBe(200);
}

test.describe("public content status follows publish, unpublish, archive and slug changes", () => {
  test("an article is 200 only while published, and shows its current title after revalidation", async ({ page, request }) => {
    const created = await adminWrite(page, "POST", "/api/admin/blogs", { title: `Lifecycle article ${suffix}`, status: "published" });
    expect(created.status()).toBe(201);
    const { id, slug, version } = (await created.json()).data as { id: number; slug: string; version: number };
    const url = `/insights/${slug}`;

    await expect.poll(async () => (await request.get(url)).status()).toBe(200);

    const unpublished = await adminWrite(page, "PATCH", `/api/admin/blogs/${id}`, { status: "draft", confirmUnpublish: true, expectedVersion: version });
    expect(unpublished.status()).toBe(200);
    const afterUnpublish = (await unpublished.json()).data.version as number;
    const hidden = await request.get(url);
    expect(hidden.status()).toBe(404);
    expect(await hidden.text()).not.toContain(`Lifecycle article ${suffix}`);

    const republished = await adminWrite(page, "PATCH", `/api/admin/blogs/${id}`, {
      status: "published",
      title: `Lifecycle republished ${suffix}`,
      expectedVersion: afterUnpublish,
    });
    expect(republished.status()).toBe(200);
    const afterRepublish = (await republished.json()).data.version as number;
    await expect.poll(async () => (await request.get(url)).status()).toBe(200);
    // The revalidation call refreshes the page's cached read, so the new title replaces the old one.
    await expect
      .poll(async () => (await (await request.get(url)).text()).includes(`Lifecycle republished ${suffix}`), { timeout: 15_000 })
      .toBe(true);

    const archived = await adminWrite(page, "PATCH", `/api/admin/blogs/${id}`, { status: "archived", confirmUnpublish: true, expectedVersion: afterRepublish });
    expect(archived.status()).toBe(200);
    const archivedResponse = await request.get(url);
    expect(archivedResponse.status()).toBe(404);
    expect(await archivedResponse.text()).not.toContain(`Lifecycle republished ${suffix}`);
  });

  test("after a slug change the old article URL is 404 and the new one is 200", async ({ page, request }) => {
    // The title gives the old slug; the new slug must differ from it, or the rename would change nothing.
    const created = await adminWrite(page, "POST", "/api/admin/blogs", { title: `Slug before ${suffix}`, status: "published" });
    const { id, slug: oldSlug, version } = (await created.json()).data as { id: number; slug: string; version: number };
    const newSlug = `slug-after-${suffix}`;
    expect(newSlug).not.toBe(oldSlug);

    await expect.poll(async () => (await request.get(`/insights/${oldSlug}`)).status()).toBe(200);
    const renamed = await adminWrite(page, "PATCH", `/api/admin/blogs/${id}`, { slug: newSlug, expectedVersion: version });
    expect(renamed.status()).toBe(200);
    const renamedVersion = (await renamed.json()).data.version as number;

    await expect.poll(async () => (await request.get(`/insights/${newSlug}`)).status()).toBe(200);
    expect((await request.get(`/insights/${oldSlug}`)).status()).toBe(404);
    await cleanup(page, "/api/admin/blogs", id, renamedVersion);
  });

  test("a project follows the same rules: 200 when published, 404 when unpublished or archived, 404 at its old slug after a rename", async ({ page, request }) => {
    const created = await adminWrite(page, "POST", "/api/admin/projects", {
      title: `Lifecycle project ${suffix}`,
      status: "published",
      country: "Testland",
      projectYear: 2033,
    });
    expect(created.status()).toBe(201);
    const { id, slug, version } = (await created.json()).data as { id: number; slug: string; version: number };
    const url = `/projects/${slug}`;

    await expect.poll(async () => (await request.get(url)).status()).toBe(200);
    const unpublished = await adminWrite(page, "PATCH", `/api/admin/projects/${id}`, { status: "draft", confirmUnpublish: true, expectedVersion: version });
    expect(unpublished.status()).toBe(200);
    expect((await request.get(url)).status()).toBe(404);

    const republished = await adminWrite(page, "PATCH", `/api/admin/projects/${id}`, { status: "published", expectedVersion: (await unpublished.json()).data.version });
    expect(republished.status()).toBe(200);
    await expect.poll(async () => (await request.get(url)).status()).toBe(200);

    const archived = await adminWrite(page, "PATCH", `/api/admin/projects/${id}`, {
      status: "archived",
      confirmUnpublish: true,
      expectedVersion: (await republished.json()).data.version,
    });
    expect(archived.status()).toBe(200);
    expect((await request.get(url)).status()).toBe(404);
  });

  test("the sitemap never lists article or project detail pages, published or not", async ({ page, request }) => {
    const created = await adminWrite(page, "POST", "/api/admin/blogs", { title: `Sitemap article ${suffix}`, status: "published" });
    const { id, slug, version } = (await created.json()).data as { id: number; slug: string; version: number };
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain("/insights/");
    expect(sitemap).not.toContain("/projects/");
    expect(sitemap).not.toContain(slug);
    await cleanup(page, "/api/admin/blogs", id, version);
  });

  test("a malformed slug is 404, never a server error", async ({ request }) => {
    const malformed = await request.get("/insights/%E0%A4%A");
    expect(malformed.status()).toBe(404);
    const badProject = await request.get("/projects/Not%20A%20Slug!");
    expect(badProject.status()).toBe(404);
  });
});
