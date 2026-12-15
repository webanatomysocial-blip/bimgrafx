import { execFileSync } from "node:child_process";
import path from "node:path";
import { ADMIN_EMAIL, API_ORIGIN, EDITOR_EMAIL, EDITOR_STATE, WEB_ORIGIN } from "../support/paths";
import { adminPassword, editorPassword, signIn } from "../support/auth";
import { expect, test } from "../support/fixtures";

test.describe("signed-out visitors", () => {
  test("protected admin pages send visitors to the login page", async ({ page, watch }) => {
    watch.allow(/\/api\/auth\/me$/, 401);
    await page.goto("/admin/blogs");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  });

  test("a wrong password is rejected with a message and no session", async ({ page, watch }) => {
    watch.allow(/\/api\/auth\/login$/, 401);
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(ADMIN_EMAIL);
    await page.getByLabel("Password").fill("definitely-wrong-password-123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("the API refuses unauthenticated requests", async ({ request }) => {
    const res = await request.get(`${API_ORIGIN}/api/admin/blogs`);
    expect(res.status()).toBe(401);
  });
});

test.describe("admin session", () => {
  test("sign in, stay signed in after reload, then sign out", async ({ page, watch }) => {
    watch.allow(/\/api\/auth\/me$/, 401);
    await signIn(page, ADMIN_EMAIL, adminPassword());
    await expect(page.getByRole("heading", { name: "Overview", level: 1 })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { name: "Overview", level: 1 })).toBeVisible();

    await page.getByRole("button", { name: /E2E Admin/ }).click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/admin\/login/);

    await page.goto("/admin/blogs");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});

test.describe("editor role", () => {
  test.use({ storageState: EDITOR_STATE });

  test("editors do not see admin-only navigation", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Overview", level: 1 })).toBeVisible();
    for (const label of ["Users", "Settings", "Services", "Activity"]) {
      await expect(page.getByRole("link", { name: label, exact: true })).toHaveCount(0);
    }
    await expect(page.getByRole("link", { name: "Blogs", exact: true }).first()).toBeVisible();
  });

  test("editors see a permission message on admin-only pages", async ({ page }) => {
    await page.goto("/admin/users");
    await expect(page.getByText("You do not have access to this page")).toBeVisible();
  });

  test("the API rejects editor requests to admin-only endpoints", async ({ page }) => {
    const users = await page.request.get("/api/admin/users");
    expect(users.status()).toBe(403);
    const settings = await page.request.get("/api/admin/settings");
    expect(settings.status()).toBe(403);
  });

  test("writes without a CSRF token are refused", async ({ page, watch }) => {
    watch.allow(/\/api\/admin\/categories$/, 403);
    const res = await page.request.post("/api/admin/categories", {
      headers: { Origin: WEB_ORIGIN },
      data: { name: "No token", slug: "no-token" },
    });
    expect(res.status()).toBe(403);
  });

  test("editors can publish, but the permission-aware UI never offers deletion", async ({ page }) => {
    await page.goto("/admin/blogs/new");
    await expect(page.getByRole("button", { name: "Save draft" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Publish", exact: true })).toBeVisible();
    await page.goto("/admin/blogs");
    await expect(page.getByRole("button", { name: /^Delete / })).toHaveCount(0);
  });
});

test.describe("session expiry", () => {
  test("an expired session returns the user to sign-in with a clear message", async ({ page, request, watch }) => {
    watch.allow(/\/api\//, 401);
    // A session of its own, so expiring it cannot sign out the other specs.
    const login = await request.post(`${API_ORIGIN}/api/auth/login`, { headers: { Origin: WEB_ORIGIN }, data: { email: EDITOR_EMAIL, password: editorPassword() } });
    expect(login.status()).toBe(200);
    const cookie = /bgx_session=([^;]+)/.exec(login.headers()["set-cookie"] ?? "")?.[1];
    expect(cookie, "login sets the session cookie").toBeTruthy();
    const sid = JSON.parse(Buffer.from(cookie!.split(".")[1], "base64url").toString()).sid as string;

    const expired = execFileSync(process.execPath, ["--import", "tsx", "tests/e2e/expire-session.ts", sid], {
      cwd: path.resolve(__dirname, "..", "..", "backend"),
      env: { ...process.env, TEST_DB_NAME: "bimgrafx_test" },
      encoding: "utf8",
    });
    expect(expired).toContain("Expired 1 session(s).");

    await page.context().addCookies([{ name: "bgx_session", value: cookie!, url: WEB_ORIGIN }]);
    await page.goto("/admin/blogs");
    await expect(page).toHaveURL(/\/admin\/login\?.*reason=expired/);
    await expect(page.getByRole("status").filter({ hasText: "Your session has ended" })).toBeVisible();
  });
});
