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

  test("the ecosystem panel is translucent and blurred at first, then opaque with the logo", async ({ page, watch }) => {
    await page.goto("/services");
    const card = page.getByRole("group", { name: "BIM & GrafX" });
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    // Early frame: the white panel is still translucent and blurred over the photo.
    await page.waitForTimeout(120);
    const early = await card.evaluate((el) => {
      const panel = [...el.querySelectorAll("div")].find((d) => getComputedStyle(d).backdropFilter.includes("blur"));
      return panel ? { alpha: Number(getComputedStyle(panel).backgroundColor.match(/[\d.]+(?=\)$)/)?.[0] ?? 1), blur: getComputedStyle(panel).backdropFilter } : null;
    });
    expect(early).not.toBeNull();
    expect(early!.alpha).toBeLessThan(0.5);
    expect(early!.blur).toContain("blur");
    // Settled: the panel is opaque, the logo shows and the caption has moved out of the card.
    await page.waitForTimeout(700);
    // Card images in order: photo, icon, logo.
    const logo = card.locator("img").nth(2);
    await expect(logo).toHaveCSS("opacity", "1");
    const settled = await card.evaluate((el) => {
      const panel = [...el.querySelectorAll("div")].find((d) => getComputedStyle(d).backdropFilter.includes("blur"));
      return getComputedStyle(panel!).backgroundColor;
    });
    expect(settled).toBe("rgb(255, 255, 255)");
  });

  test("on a phone each service block is one viewport tall, with the photo inset from the edges", async ({ page, watch }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/services");
    const items = page.getByRole("region", { name: "What We Do" }).locator("ol > li");
    const tops = await items.evaluateAll((els) => els.slice(0, 3).map((el) => el.getBoundingClientRect().top));
    // Reference: the block pitch equals the viewport height (844 at 390 x 844), not a fixed 900px.
    expect(Math.round(tops[1] - tops[0])).toBe(844);
    expect(Math.round(tops[2] - tops[1])).toBe(844);
    const photo = items.first().locator("figure img");
    const box = await photo.boundingBox();
    expect(Math.round(box!.x)).toBe(21);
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
