import fs from "node:fs";
import path from "node:path";
import { test as setup } from "@playwright/test";
import { ADMIN_EMAIL, ADMIN_STATE, EDITOR_EMAIL, EDITOR_STATE, WEB_ORIGIN } from "../support/paths";
import { adminPassword, editorPassword, signIn } from "../support/auth";

// Saves one signed-in session per role. The files hold session cookies, so they live in an ignored folder.
setup("save signed-in sessions for admin and editor", async ({ browser }) => {
  fs.mkdirSync(path.dirname(ADMIN_STATE), { recursive: true });
  for (const [email, password, file] of [
    [ADMIN_EMAIL, adminPassword(), ADMIN_STATE],
    [EDITOR_EMAIL, editorPassword(), EDITOR_STATE],
  ] as const) {
    const context = await browser.newContext({ baseURL: WEB_ORIGIN });
    const page = await context.newPage();
    await signIn(page, email, password);
    await context.storageState({ path: file });
    await context.close();
  }
});
