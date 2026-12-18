import { expect, test } from "../support/fixtures";

test.describe("services overview", () => {
  test("shows the pillars, the ten services in order and the industries", async ({ page, watch }) => {
    await page.goto("/services");
    await expect(page.getByRole("heading", { level: 1, name: "Services" })).toBeVisible();

    const pillars = page.getByRole("region", { name: "Our Ecosystem" }).getByRole("heading", { level: 3 });
    await expect(pillars).toHaveText(["BIM & GrafX", "Design", "Academy", "Automation"]);

    const services = page.getByRole("region", { name: "What We Do" }).getByRole("heading", { level: 3 });
    await expect(services).toHaveText([
      "CAD",
      "Design BIM",
      "Construction BIM",
      "As-built Modelling",
      "FM Integration",
      "4D BIM (Planning)",
      "5D BIM (BOQs)",
      "Parametric Design",
      "Automation",
      "Visualization",
    ]);

    const industries = page.getByRole("region", { name: "Beyond Boundaries. Across Industries." });
    await expect(industries.getByText("Religious Institutions")).toBeVisible();
    await expect(industries.getByText("Residential")).toBeVisible();
  });

  test("the unbuilt service pages are text, not links, and the photo follows the scroll", async ({ page, watch }) => {
    await page.goto("/services");
    const section = page.getByRole("region", { name: "What We Do" });
    await expect(section.getByRole("link", { name: "Read More" })).toHaveCount(0);
    await expect(section.getByText("Read More", { exact: true })).toHaveCount(10);

    // The stage is sticky frames (no class switch, as on the reference): the photo at the middle of the viewport is the service in view.
    const third = section.locator("ol > li").nth(2);
    await third.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect
      .poll(() =>
        page.evaluate(() => {
          const hit = document.elementFromPoint(window.innerWidth * 0.75, window.innerHeight / 2);
          return hit instanceof HTMLImageElement ? hit.currentSrc : "";
        }),
      )
      .toContain("service-03-construction-bim");
  });

  test("the page is noindex until approved, never requests Framer, and fits a phone width", async ({ page, request, watch }) => {
    const external: string[] = [];
    page.on("request", (req) => {
      if (/framer/i.test(req.url())) external.push(req.url());
    });
    const response = await request.get("/services");
    expect(await response.text()).toMatch(/<meta name="robots" content="noindex, nofollow"/);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/services");
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(external).toEqual([]);
  });
});
