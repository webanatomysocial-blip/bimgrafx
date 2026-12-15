import { expect, test } from "@playwright/test";

// The frontend revalidation endpoint: authenticated by the shared secret, validated, and never echoes the secret.
const SECRET = process.env.E2E_REVALIDATE_SECRET ?? "";
const PATH = "/cms-revalidate";

test.describe("CMS revalidation endpoint", () => {
  test("rejects a request without the secret", async ({ request }) => {
    const res = await request.post(PATH, { data: { tags: ["blogs"] } });
    expect(res.status()).toBe(401);
    expect(await res.json()).toMatchObject({ success: false });
  });

  test("rejects a wrong secret of the same and of a different length", async ({ request }) => {
    const same = await request.post(PATH, { headers: { "x-revalidate-secret": "x".repeat(SECRET.length) }, data: { tags: ["blogs"] } });
    const short = await request.post(PATH, { headers: { "x-revalidate-secret": "short" }, data: { tags: ["blogs"] } });
    expect(same.status()).toBe(401);
    expect(short.status()).toBe(401);
  });

  test("rejects unknown or malformed tags", async ({ request }) => {
    const res = await request.post(PATH, { headers: { "x-revalidate-secret": SECRET }, data: { tags: ["blogs", "anything-else"] } });
    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.errors.length).toBeGreaterThan(0);
  });

  test("accepts valid tags with the right secret and does not echo it", async ({ request }) => {
    const res = await request.post(PATH, { headers: { "x-revalidate-secret": SECRET }, data: { tags: ["blogs", "blog:some-post", "settings"] } });
    expect(res.status()).toBe(200);
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ success: true, revalidated: ["blogs", "blog:some-post", "settings"] });
    expect(text).not.toContain(SECRET);
  });
});
