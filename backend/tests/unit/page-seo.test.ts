import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  findStaticPage,
  getStaticPages,
  PUBLIC_PAGES_MANIFEST,
  readPublicPagesManifest,
  reloadStaticPages,
} from "../../src/config/static-pages";
import { EMPTY_OVERRIDE, isEmptyOverride, resolvePageSeo, type SeoGlobals, type SeoImage } from "../../src/services/page-seo.resolve";
import { pageKeyParams, updateSeoPageSchema } from "../../src/validators/seo.validator";

const globals: SeoGlobals = {
  siteName: "Bimgrafx",
  defaultSeoTitle: "Site default title",
  defaultSeoDescription: "Site default description",
  defaultSocialImage: null,
};
const home = findStaticPage("home")!;
const image: SeoImage = { id: 7, url: "/uploads/portfolio/a.webp", thumbnailUrl: null, altText: null, width: 10, height: 10 };

describe("static page registry", () => {
  it("has unique keys and an approved path for every page", () => {
    const pages = getStaticPages();
    const keys = pages.map((p) => p.key);
    assert.equal(new Set(keys).size, keys.length);
    for (const page of pages) assert.match(page.path, /^\/[a-z0-9/-]*$/, page.key);
  });

  it("reads the generated manifest: home, About, Contact, Events, Insights, Projects and Services are active, the rest planned", () => {
    assert.deepEqual(
      getStaticPages().filter((p) => p.status === "active").map((p) => p.key).sort(),
      ["about", "blog", "contact", "events", "home", "portfolio", "project-delivery", "services"],
    );
    assert.equal(home.seoIntegrated, true);
    assert.equal(findStaticPage("careers")?.status, "planned");
    assert.equal(findStaticPage("careers")?.path, "/careers");
  });

  it("rejects a manifest that is missing, invalid or has duplicates", () => {
    const dir = mkdtempSync(join(tmpdir(), "bgx-manifest-"));
    try {
      assert.throws(() => readPublicPagesManifest(join(dir, "absent.json")), /missing or unreadable/);
      const bad = join(dir, "bad.json");
      writeFileSync(bad, JSON.stringify({ generatedAt: "x", pages: [{ key: "Home Page", name: "x", path: "/", status: "active", seoIntegrated: true, defaults: { title: "x", description: null, indexable: true, follow: true } }] }));
      assert.throws(() => readPublicPagesManifest(bad), /invalid/);
      const page = (key: string, path: string) => ({ key, name: key, path, status: "planned", seoIntegrated: false, defaults: { title: key, description: null, indexable: true, follow: true } });
      const dup = join(dir, "dup.json");
      writeFileSync(dup, JSON.stringify({ generatedAt: "x", pages: [page("about", "/about"), page("about", "/about-2")] }));
      assert.throws(() => readPublicPagesManifest(dup), /duplicate/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("reload reports added and removed keys, then restores the real manifest", () => {
    const dir = mkdtempSync(join(tmpdir(), "bgx-reload-"));
    try {
      const file = join(dir, "m.json");
      const page = (key: string, path: string) => ({ key, name: key, path, status: "active", seoIntegrated: true, defaults: { title: key, description: null, indexable: true, follow: true } });
      writeFileSync(file, JSON.stringify({ generatedAt: "x", pages: [page("home", "/"), page("news", "/news")] }));
      const realKeys = getStaticPages().map((p) => p.key);
      const summary = reloadStaticPages(file);
      assert.deepEqual(summary.added, ["news"]);
      // Every other real key is removed: the sample file keeps only home.
      assert.deepEqual([...summary.removed].sort(), realKeys.filter((key) => key !== "home").sort());
      assert.equal(summary.active, 2);
    } finally {
      reloadStaticPages(PUBLIC_PAGES_MANIFEST);
      rmSync(dir, { recursive: true, force: true });
    }
    assert.equal(findStaticPage("careers")?.status, "planned");
  });
});

describe("resolvePageSeo fallbacks", () => {
  it("uses the code defaults when nothing is overridden", () => {
    const r = resolvePageSeo(home, EMPTY_OVERRIDE, globals);
    assert.equal(r.title, "Bimgrafx");
    assert.equal(r.description, home.defaults.description);
    assert.deepEqual(r.robots, { index: true, follow: true });
    assert.equal(r.twitter.cardType, "summary");
  });

  it("uses the global SEO setting when the page has no default", () => {
    const about = findStaticPage("about")!;
    const r = resolvePageSeo(about, EMPTY_OVERRIDE, { ...globals, defaultSeoDescription: "Global" });
    assert.equal(r.title, "About us");
    assert.equal(r.description, "Global");
  });

  it("treats blank overrides as unset", () => {
    const r = resolvePageSeo(home, { ...EMPTY_OVERRIDE, metaTitle: "   ", metaDescription: "" }, globals);
    assert.equal(r.title, "Bimgrafx");
    assert.equal(r.description, home.defaults.description);
  });

  it("lets social fields follow the resolved page values, then the global image", () => {
    const r = resolvePageSeo(home, { ...EMPTY_OVERRIDE, metaTitle: "Custom" }, { ...globals, defaultSocialImage: image });
    assert.equal(r.openGraph.title, "Custom");
    assert.equal(r.openGraph.image, image);
    assert.equal(r.twitter.title, "Custom");
    assert.equal(r.twitter.cardType, "summary_large_image", "an image makes a large card by default");
  });

  it("keeps an explicit twitter card choice and robots overrides", () => {
    const r = resolvePageSeo(home, { ...EMPTY_OVERRIDE, robotsIndex: false, robotsFollow: false, twitterCardType: "summary", twitterImage: image }, globals);
    assert.deepEqual(r.robots, { index: false, follow: false });
    assert.equal(r.twitter.cardType, "summary");
  });

  it("detects an override with no values", () => {
    assert.equal(isEmptyOverride(EMPTY_OVERRIDE), true);
    assert.equal(isEmptyOverride({ ...EMPTY_OVERRIDE, robotsIndex: false }), false);
  });
});

describe("SEO input validation", () => {
  it("requires expectedVersion on a save and allows a partial body", () => {
    assert.equal(updateSeoPageSchema.safeParse({ metaTitle: "x" }).success, false);
    const ok = updateSeoPageSchema.safeParse({ expectedVersion: 0, metaTitle: "x" });
    assert.equal(ok.success, true);
    if (ok.success) assert.equal(ok.data.robotsIndex, undefined, "omitted fields stay omitted");
  });

  it("rejects a canonical that is not an http(s) URL", () => {
    assert.equal(updateSeoPageSchema.safeParse({ expectedVersion: 0, canonicalUrl: "javascript:alert(1)" }).success, false);
    assert.equal(updateSeoPageSchema.safeParse({ expectedVersion: 0, canonicalUrl: "https://example.com/" }).success, true);
  });

  it("accepts only lowercase slug page keys", () => {
    assert.equal(pageKeyParams.safeParse({ pageKey: "home" }).success, true);
    assert.equal(pageKeyParams.safeParse({ pageKey: "../admin" }).success, false);
    assert.equal(pageKeyParams.safeParse({ pageKey: "Home" }).success, false);
  });
});
