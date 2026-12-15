import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createBlogSchema, updateBlogSchema } from "../../src/validators/blogs.validator";
import { createProjectSchema } from "../../src/validators/projects.validator";
import { createUserSchema, settingsSchema } from "../../src/validators/admin.validator";
import { passwordSchema } from "../../src/validators/auth.validator";

describe("blog validators", () => {
  it("create fills defaults for omitted optional fields", () => {
    const parsed = createBlogSchema.parse({ title: "A new post" });
    assert.equal(parsed.status, "draft");
    assert.equal(parsed.isFeatured, false);
    assert.deepEqual(parsed.tagIds, []);
    assert.equal(parsed.content, "");
  });

  it("update leaves omitted fields undefined so PATCH does not clear them", () => {
    const parsed = updateBlogSchema.parse({ title: "Only the title changes" });
    assert.equal(parsed.excerpt, undefined);
    assert.equal(parsed.featuredImageId, undefined);
    assert.equal(parsed.status, undefined);
  });

  it("blank optional text becomes null", () => {
    const parsed = createBlogSchema.parse({ title: "A new post", excerpt: "   ", seoTitle: "" });
    assert.equal(parsed.excerpt, null);
    assert.equal(parsed.seoTitle, null);
  });

  it("rejects titles that are too short and unknown statuses", () => {
    assert.equal(createBlogSchema.safeParse({ title: "ab" }).success, false);
    assert.equal(createBlogSchema.safeParse({ title: "Valid title", status: "deleted" }).success, false);
  });

  it("rejects non-http canonical URLs", () => {
    assert.equal(createBlogSchema.safeParse({ title: "Valid title", canonicalUrl: "javascript:alert(1)" }).success, false);
  });
});

describe("project validators", () => {
  it("accepts a gallery with captions and rejects a gallery entry without a media id", () => {
    assert.equal(createProjectSchema.safeParse({ title: "Tower", gallery: [{ mediaId: 3, caption: "Front" }] }).success, true);
    assert.equal(createProjectSchema.safeParse({ title: "Tower", gallery: [{ caption: "No media" }] }).success, false);
  });

  it("rejects implausible project years", () => {
    assert.equal(createProjectSchema.safeParse({ title: "Tower", projectYear: 1200 }).success, false);
  });
});

describe("admin validators", () => {
  it("requires a 12+ character password for new users and a valid role", () => {
    assert.equal(createUserSchema.safeParse({ name: "Ana", email: "ana@example.com", password: "short" }).success, false);
    assert.equal(createUserSchema.safeParse({ name: "Ana", email: "ana@example.com", password: "long enough password", role: "owner" }).success, false);
    const ok = createUserSchema.parse({ name: "Ana", email: "Ana@Example.com", password: "long enough password" });
    assert.equal(ok.email, "ana@example.com");
    assert.equal(ok.role, "editor");
  });

  it("limits page sizes and social links", () => {
    assert.equal(settingsSchema.safeParse({ blogPageSize: 2 }).success, false);
    assert.equal(settingsSchema.safeParse({ socialLinks: [{ label: "X", url: "ftp://x" }] }).success, false);
    assert.equal(settingsSchema.safeParse({ socialLinks: [{ label: "X", url: "https://x.example" }] }).success, true);
  });

  it("rejects new passwords longer than 72 characters", () => {
    assert.equal(passwordSchema.safeParse({ currentPassword: "x", newPassword: "x".repeat(73) }).success, false);
  });
});
