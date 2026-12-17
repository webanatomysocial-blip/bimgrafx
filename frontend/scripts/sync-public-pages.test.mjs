import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { buildManifestPages, checkPages, discoverAppPages, PLANNED_PAGES } from "./sync-public-pages.mjs";

// Builds a fake app/(website) tree in a temp folder. Files map relative paths to contents.
function makeApp(files) {
  const root = mkdtempSync(join(tmpdir(), "bgx-routes-"));
  for (const [rel, content] of Object.entries(files)) {
    const file = join(root, rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  return root;
}

const seoTs = (key, extra = "") =>
  `export const pageSeo = { key: "${key}", name: "${key} name", title: "${key} title", description: "desc", indexable: true, follow: true${extra} };\n`;
const integrated = () =>
  `import { getPageMetadata } from "@/lib/seo/metadata";\nimport { pageSeo } from "./seo";\nexport async function generateMetadata() { return getPageMetadata(pageSeo.key); }\nexport default function P() { return null; }\n`;
const plain = `export default function P() { return null; }\n`;

describe("discoverAppPages", () => {
  it("treats the route group as no URL segment and finds the homepage", () => {
    const root = makeApp({ "(website)/page.tsx": plain, "(website)/seo.ts": seoTs("home") });
    const { pages } = discoverAppPages(join(root, "(website)"));
    assert.deepEqual(pages.map((p) => [p.key, p.path]), [["home", "/"]]);
    rmSync(root, { recursive: true, force: true });
  });

  it("registers nested static routes and excludes private, dynamic, api, admin and preview folders", () => {
    const root = makeApp({
      "(website)/page.tsx": plain,
      "(website)/about/page.tsx": plain,
      "(website)/_drafts/page.tsx": plain,
      "(website)/blog/[slug]/page.tsx": plain,
      "(website)/api/page.tsx": plain,
      "(website)/admin/page.tsx": plain,
      "(website)/preview/page.tsx": plain,
      "(website)/@modal/page.tsx": plain,
      "(website)/(.)photo/page.tsx": plain,
    });
    const { pages, excluded } = discoverAppPages(join(root, "(website)"));
    assert.deepEqual(pages.map((p) => p.path), ["/", "/about"].filter((p) => p === "/" || p === "/about"));
    const reasons = Object.fromEntries(excluded.map((e) => [e.path, e.reason]));
    assert.equal(reasons["/_drafts"], "private folder");
    assert.equal(reasons["/blog/[slug]"], "unresolved dynamic route template");
    assert.ok(excluded.some((e) => e.path === "/api" && e.reason === "excluded folder"));
    rmSync(root, { recursive: true, force: true });
  });

  it("marks a page without a seo.ts as not integrated, with a derived key", () => {
    const root = makeApp({ "(website)/services/page.tsx": plain });
    const built = buildManifestPages({ discovered: discoverAppPages(join(root, "(website)")).pages });
    const services = built.find((p) => p.path === "/services");
    assert.equal(services.key, "services");
    assert.equal(services.status, "active");
    assert.equal(services.seoIntegrated, false);
    rmSync(root, { recursive: true, force: true });
  });

  it("is integrated only when generateMetadata calls getPageMetadata with the page key", () => {
    const root = makeApp({ "(website)/about/page.tsx": integrated(), "(website)/about/seo.ts": seoTs("about") });
    const [page] = discoverAppPages(join(root, "(website)")).pages;
    assert.equal(page.seoIntegrated, true);
    rmSync(root, { recursive: true, force: true });
  });

  it("does not count a page that only imports the helper", () => {
    const root = makeApp({
      "(website)/about/page.tsx": `import { getPageMetadata } from "@/lib/seo/metadata";\nexport default function P() { return null; }\n`,
      "(website)/about/seo.ts": seoTs("about"),
    });
    const [page] = discoverAppPages(join(root, "(website)")).pages;
    assert.equal(page.seoIntegrated, false);
    rmSync(root, { recursive: true, force: true });
  });
});

describe("buildManifestPages", () => {
  const active = (key, path) => ({ key, name: key, path, status: "active", seoIntegrated: true, defaults: { title: key, description: null, indexable: true, follow: true } });

  it("keeps the planned pages that are not built, and a built page replaces a planned one", () => {
    const built = buildManifestPages({ discovered: [active("home", "/"), active("about", "/about")] });
    assert.equal(built.find((p) => p.key === "about").status, "active");
    assert.equal(built.filter((p) => p.status === "planned").length, PLANNED_PAGES.length - 1);
    assert.equal(built[0].key, "home", "active pages come first");
  });

  it("marks a page that disappeared as retired and keeps its key", () => {
    const previous = [active("home", "/"), active("news", "/news")];
    const built = buildManifestPages({ discovered: [active("home", "/")], previousPages: previous });
    const news = built.find((p) => p.key === "news");
    assert.equal(news.status, "retired");
    assert.equal(news.seoIntegrated, false);
  });

  it("refuses duplicate keys and duplicate routes", () => {
    assert.throws(() => buildManifestPages({ discovered: [active("a", "/a"), active("a", "/b")] }), /Duplicate page key/);
    assert.throws(() => buildManifestPages({ discovered: [active("a", "/a"), active("b", "/a")] }), /Duplicate route/);
  });

  it("refuses an invalid key", () => {
    assert.throws(() => buildManifestPages({ discovered: [active("Bad Key", "/bad")] }), /Invalid page key/);
  });
});

describe("checkPages", () => {
  it("fails for an active page without SEO integration and for a stale manifest", () => {
    const pages = [{ key: "x", name: "x", path: "/x", status: "active", seoIntegrated: false, defaults: { title: "x", description: null, indexable: true, follow: true } }];
    const problems = checkPages(pages, []);
    assert.equal(problems.length, 2);
    assert.match(problems[0], /does not export pageSeo/);
    assert.match(problems[1], /out of date/);
  });

  it("passes when the committed manifest matches and every active page is integrated", () => {
    const pages = [{ key: "home", name: "h", path: "/", status: "active", seoIntegrated: true, defaults: { title: "h", description: null, indexable: true, follow: true } }];
    assert.deepEqual(checkPages(pages, pages), []);
  });
});

describe("test-only routes", () => {
  it("never registers an e2e- route and drops an earlier entry for one", () => {
    const root = makeApp({ "(website)/page.tsx": plain, "(website)/seo.ts": seoTs("home"), "(website)/e2e-transition-probe/page.tsx": plain });
    const { pages, excluded } = discoverAppPages(join(root, "(website)"));
    assert.deepEqual(pages.map((p) => p.key), ["home"]);
    assert.ok(excluded.some((e) => e.path === "/e2e-transition-probe" && e.reason === "test-only route"));
    const previous = [{ key: "e2e-transition-probe", name: "Probe", path: "/e2e-transition-probe", status: "retired", seoIntegrated: false, defaults: { title: "Probe", description: null, indexable: true, follow: true } }];
    const built = buildManifestPages({ discovered: pages, previousPages: previous });
    assert.ok(!built.some((p) => p.path.includes("e2e")));
    rmSync(root, { recursive: true, force: true });
  });
});
