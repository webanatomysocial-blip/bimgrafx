import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { findStaticPage, STATIC_PAGES } from "../../src/config/static-pages";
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
    const keys = STATIC_PAGES.map((p) => p.key);
    assert.equal(new Set(keys).size, keys.length);
    for (const page of STATIC_PAGES) assert.match(page.path, /^\/[a-z0-9/-]*$/, page.key);
  });

  it("only the homepage is implemented at the moment", () => {
    assert.deepEqual(
      STATIC_PAGES.filter((p) => p.status === "implemented").map((p) => p.key),
      ["home"],
    );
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
