import { ADMIN_STATE, EDITOR_STATE } from "../support/paths";
import { expect, test } from "../support/fixtures";

const suffix = Date.now().toString(36);
const title = `E2E article ${suffix}`;

async function fillBody(page: import("@playwright/test").Page, text: string) {
  const editor = page.locator(".ProseMirror").first();
  await editor.click();
  await page.keyboard.type(text);
}

test.describe("admin blog lifecycle", () => {
  test.use({ storageState: ADMIN_STATE });

  test("create a draft, publish it, and see it in the list", async ({ page }) => {
    await page.goto("/admin/blogs/new");
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByLabel("Excerpt").fill("A short summary written by the end-to-end suite.");
    await fillBody(page, "The first paragraph of the test article.");

    // Author picker: admins can choose any active user.
    await page.getByRole("combobox", { name: "Author" }).click();
    await expect(page.getByRole("option", { name: "E2E Admin" })).toBeVisible();
    await page.getByRole("option", { name: "E2E Admin" }).click();

    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByText("Draft saved")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/blogs\/\d+\/edit$/);

    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await expect(page.getByText("Published", { exact: true }).first()).toBeVisible();

    await page.goto("/admin/blogs");
    await page.getByLabel("Search blogs").fill(title);
    await expect(page.getByRole("row", { name: new RegExp(title) })).toContainText("Published");

    // The saved post is public by slug, and drafts stay out of the public API.
    const list = await page.request.get(`/api/admin/blogs?q=${encodeURIComponent(title)}`);
    const row = ((await list.json()) as { data: { slug: string }[] }).data[0];
    const publicRes = await page.request.get(`/api/blogs/${row.slug}`);
    expect(publicRes.status()).toBe(200);
  });

  test("a stale save is refused with a clear message", async ({ page, context, watch }) => {
    watch.allow(/\/api\/admin\/blogs\/\d+$/, 409);
    await page.goto("/admin/blogs");
    await page.getByLabel("Search blogs").fill(title);
    await page.getByRole("row", { name: new RegExp(title) }).getByRole("link").first().click();
    await expect(page).toHaveURL(/\/admin\/blogs\/\d+\/edit$/);
    const editUrl = page.url();

    const second = await context.newPage();
    await second.goto(editUrl);
    await second.getByLabel("Excerpt").fill("Changed in the second tab.");
    await second.getByRole("button", { name: "Update", exact: true }).click();
    await expect(second.getByText("Changes saved")).toBeVisible();

    await page.getByLabel("Excerpt").fill("Changed in the first tab, which is now stale.");
    await page.getByRole("button", { name: "Update", exact: true }).click();
    await expect(page.getByText("This blog was changed in another session. Reload it before saving again.").first()).toBeVisible();
    await second.close();
  });

  test("update keeps a live post live; moving it to draft asks first and takes it off the site", async ({ page }) => {
    await page.goto("/admin/blogs");
    await page.getByLabel("Search blogs").fill(title);
    await page.getByRole("row", { name: new RegExp(title) }).getByRole("link").first().click();
    await expect(page).toHaveURL(/\/admin\/blogs\/\d+\/edit$/);
    const id = page.url().match(/blogs\/(\d+)\/edit/)![1];
    // A live post has no Save draft action, only Update and Move to draft.
    await expect(page.getByRole("button", { name: "Save draft" })).toHaveCount(0);

    await page.getByLabel("Excerpt").fill("Updated while live.");
    await page.getByRole("button", { name: "Update", exact: true }).click();
    await expect(page.getByText("Changes saved")).toBeVisible();
    const stillLive = (await (await page.request.get(`/api/admin/blogs/${id}`)).json()) as { data: { status: string; slug: string } };
    expect(stillLive.data.status).toBe("published");

    await page.getByRole("button", { name: "Move to draft", exact: true }).click();
    const dialog = page.getByRole("alertdialog");
    await expect(dialog).toContainText("removed from the public website");
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    expect(((await (await page.request.get(`/api/admin/blogs/${id}`)).json()) as { data: { status: string } }).data.status).toBe("published");

    await page.getByRole("button", { name: "Move to draft", exact: true }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Move to draft", exact: true }).click();
    await expect(page.getByText("Moved to draft")).toBeVisible();
    const moved = (await (await page.request.get(`/api/admin/blogs/${id}`)).json()) as { data: { status: string; slug: string } };
    expect(moved.data.status).toBe("draft");
    const publicRes = await page.request.get(`/api/blogs/${stillLive.data.slug}`);
    expect(publicRes.status()).toBe(404);
  });
});

test.describe("editor blog access", () => {
  test.use({ storageState: EDITOR_STATE });

  test("editors can create and save a draft", async ({ page }) => {
    await page.goto("/admin/blogs/new");
    await page.getByLabel("Title", { exact: true }).fill(`Editor draft ${suffix}`);
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByText("Draft saved")).toBeVisible();
  });
});

test.describe("unsaved changes", () => {
  test.use({ storageState: ADMIN_STATE });

  test("leaving a post with edits asks first; staying keeps the edits", async ({ page, watch }) => {
    watch.allow(/\/api\/admin\/blogs\/categories/, 200);
    await page.goto("/admin/blogs/new");
    await page.locator("#blog-title").fill(`Guard ${suffix}`);
    await page.getByRole("link", { name: "Tags", exact: true }).first().click();
    const dialog = page.getByRole("alertdialog", { name: "Leave without saving?" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Stay on this page" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/admin\/blogs\/new$/);
    await expect(page.locator("#blog-title")).toHaveValue(`Guard ${suffix}`);

    await page.getByRole("link", { name: "Tags", exact: true }).first().click();
    await page.getByRole("alertdialog", { name: "Leave without saving?" }).getByRole("button", { name: "Leave without saving" }).click();
    await expect(page).toHaveURL(/\/admin\/tags$/);
  });

  test("a clean form navigates without asking", async ({ page }) => {
    await page.goto("/admin/blogs/new");
    await page.getByRole("link", { name: "Tags", exact: true }).first().click();
    await expect(page).toHaveURL(/\/admin\/tags$/);
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
  });
});
