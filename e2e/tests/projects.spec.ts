import { expect, test } from "../support/fixtures";

// Synthetic projects are seeded by backend/tests/e2e/content-fixtures.ts. Drafts and archived projects must never appear.
test.describe("projects listing and detail pages", () => {
  test("lists published projects, and keeps drafts and archived projects private", async ({ page, watch }) => {
    await page.goto("/projects");
    await expect(page.getByRole("heading", { level: 1, name: "Portfolio" })).toBeVisible();
    const listing = page.getByRole("region", { name: "Projects", exact: true });
    // Other specs add their own published projects to the shared test DB, so only the seeded titles are asserted here.
    await expect(listing.getByRole("heading", { level: 3, name: "Test project one: a published project" })).toBeVisible();
    await expect(listing.getByRole("heading", { level: 3, name: "Test project three: a published project" })).toBeVisible();
    await expect(page.getByText(/Test draft project|Test archived project/)).toHaveCount(0);
  });

  test("a filter shows only the matching projects, and an empty result says so", async ({ page, watch }) => {
    await page.goto("/projects?category=aviation");
    const listing = page.getByRole("region", { name: "Projects", exact: true });
    await expect(listing.getByRole("heading", { level: 3, name: "Test project one: a published project" })).toBeVisible();
    await expect(listing.getByRole("heading", { level: 3, name: "Test project two: a published project" })).toHaveCount(0);
    await expect(page.getByRole("radio", { name: "Aviation" })).toBeChecked();

    await page.goto("/projects?service=no-such-service");
    await expect(page.getByRole("status")).toHaveText("No projects match these filters.");
  });

  test("a project shows its facts, overview and related projects", async ({ page, watch }) => {
    await page.goto("/projects/test-project-one");
    await expect(page.getByRole("heading", { level: 1, name: "Test project one: a published project" })).toBeVisible();
    await expect(page.getByText("Synthetic overview paragraph one.")).toBeVisible();
    await expect(page.getByText("Overview", { exact: true })).toBeVisible();
    await expect(page.getByText("Test client")).toBeVisible();
    await expect(page.getByText("10,000 sq ft")).toBeVisible();
    const related = page.getByRole("region", { name: "More projects" }).getByRole("heading", { level: 3 });
    await expect(related).toHaveCount(2);
    await expect(related.filter({ hasText: "Test project one" })).toHaveCount(0);
  });

  test("unknown, draft and archived slugs return 404", async ({ request }) => {
    for (const slug of ["no-such-project", "test-project-draft", "test-project-archived"]) {
      const response = await request.get(`/projects/${slug}`);
      expect(response.status(), slug).toBe(404);
    }
  });

  test("the listing and project pages are noindex until approved, and never request Framer", async ({ page, request, watch }) => {
    const external: string[] = [];
    page.on("request", (req) => {
      if (/framer/i.test(req.url())) external.push(req.url());
    });
    const listing = await request.get("/projects");
    expect(await listing.text()).toMatch(/<meta name="robots" content="noindex, nofollow"/);
    const project = await request.get("/projects/test-project-two");
    expect(await project.text()).toMatch(/<meta name="robots" content="noindex, nofollow"/);
    await page.goto("/projects/test-project-two");
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
  });

  test("the listing and a project fit the viewport at a phone width", async ({ page, watch }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ["/projects", "/projects/test-project-one"]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});
