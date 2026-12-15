import { ADMIN_STATE } from "../support/paths";
import { expect, test } from "../support/fixtures";

test.use({ storageState: ADMIN_STATE });

const ROUTES = [
  { path: "/admin", heading: "Overview" },
  { path: "/admin/blogs", heading: "Blogs" },
  { path: "/admin/blogs/new", heading: null },
  { path: "/admin/portfolio", heading: "Portfolio" },
  { path: "/admin/portfolio/new", heading: null },
  { path: "/admin/media", heading: "Media Library" },
  { path: "/admin/categories", heading: "Categories" },
  { path: "/admin/tags", heading: "Tags" },
  { path: "/admin/services", heading: "Services" },
  { path: "/admin/users", heading: "Users" },
  { path: "/admin/activity", heading: "Activity" },
  { path: "/admin/settings", heading: "Settings" },
  { path: "/admin/profile", heading: "Profile" },
];

test("every admin route loads for an admin without a 404 or error state", async ({ page }) => {
  for (const route of ROUTES) {
    await page.goto(route.path);
    await expect(page.getByText("This page could not be found")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    if (route.heading) await expect(page.getByRole("heading", { name: route.heading, level: 1 })).toBeVisible();
  }
});

test("the sidebar links navigate to their pages", async ({ page }) => {
  await page.goto("/admin");
  const links: [string, RegExp][] = [
    ["Blogs", /\/admin\/blogs$/],
    ["Portfolio", /\/admin\/portfolio$/],
    ["Media Library", /\/admin\/media$/],
    ["Categories", /\/admin\/categories$/],
    ["Tags", /\/admin\/tags$/],
    ["Services", /\/admin\/services$/],
    ["Users", /\/admin\/users$/],
    ["Activity", /\/admin\/activity$/],
    ["Settings", /\/admin\/settings$/],
    ["Overview", /\/admin\/?$/],
  ];
  for (const [label, url] of links) {
    await page.getByRole("link", { name: label, exact: true }).first().click();
    await expect(page).toHaveURL(url);
  }
});
