import type { Page } from "@playwright/test";
import fs from "node:fs";
import { SAMPLE_IMAGE, WEB_ORIGIN } from "./paths";

/** Reads the CSRF token the signed-in session was issued. */
export async function csrfToken(page: Page): Promise<string> {
  const res = await page.request.get("/api/auth/me");
  const body = (await res.json()) as { data: { csrfToken: string } };
  return body.data.csrfToken;
}

/** Uploads one image through the real API, as the signed-in user, and returns the created media items. */
export async function uploadImage(page: Page, purpose: "blog" | "portfolio", fileName: string) {
  const token = await csrfToken(page);
  const res = await page.request.post(`/api/admin/media/upload?purpose=${purpose}`, {
    headers: { "X-CSRF-Token": token, Origin: WEB_ORIGIN },
    multipart: { files: { name: fileName, mimeType: "image/png", buffer: fs.readFileSync(SAMPLE_IMAGE) } },
  });
  if (!res.ok()) throw new Error(`Upload failed with HTTP ${res.status()}`);
  const body = (await res.json()) as { data: { id: number; url: string; originalName: string }[] };
  return body.data;
}
