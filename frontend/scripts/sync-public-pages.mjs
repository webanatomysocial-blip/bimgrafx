#!/usr/bin/env node
// Builds the public page manifest from the Next.js routes under src/app/(website).
// Source of truth: the page folders. A page is a folder with page.tsx; its SEO identity is the pageSeo export in the
// sibling seo.ts. Writes src/generated/public-pages.json, which the API reads (backend/src/config/static-pages.ts).
//
//   node scripts/sync-public-pages.mjs          write the manifest (dev startup and "npm run seo:sync-pages")
//   node scripts/sync-public-pages.mjs --check  fail if the manifest is stale or an active page lacks SEO integration
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const FRONTEND_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const APP_WEBSITE_DIR = join(FRONTEND_ROOT, "src/app/(website)");
export const MANIFEST_FILE = join(FRONTEND_ROOT, "src/generated/public-pages.json");

// Pages that are designed but not built yet. They stay "planned" until a page.tsx exists at the same path.
// Keys and paths are stable: saved SEO overrides are stored by key.
// Canonical route structure (adopted). Keys are stored in the database: never rename a key when a path changes.
// Old paths: what-we-offer -> services, portfolio -> projects, blog -> insights, inner-events-page -> events.
export const PLANNED_PAGES = [
  { key: "about", name: "About us", path: "/about" },
  { key: "services", name: "Services", path: "/services" },
  { key: "services-cad", name: "CAD", path: "/services/cad" },
  { key: "services-design-bim", name: "Design BIM", path: "/services/design-bim" },
  { key: "services-construction-bim", name: "Construction BIM", path: "/services/construction-bim" },
  { key: "services-as-built", name: "As-built", path: "/services/as-built" },
  { key: "project-delivery", name: "Project Delivery", path: "/project-delivery" },
  { key: "portfolio", name: "Projects", path: "/projects" },
  { key: "blog", name: "Insights", path: "/insights" },
  { key: "careers", name: "Careers", path: "/careers" },
  { key: "events", name: "Events", path: "/events" },
  { key: "timeline", name: "Timeline", path: "/timeline" },
  { key: "contact", name: "Contact us", path: "/contact" },
  { key: "privacy-policy", name: "Privacy Policy", path: "/privacy-policy" },
  { key: "terms-of-use", name: "Terms of use", path: "/terms-of-use" },
];

// Folders that never become public routes. Their page.tsx files are reported, not registered.
const EXCLUDED_SEGMENTS = new Set(["api", "admin", "preview", "cms-revalidate"]);
// Test-only routes (the E2E transition probe) are written and removed by the test run. They are never registered,
// and any earlier entry is dropped, so a test run cannot change the committed manifest.
const isTestOnlySegment = (segment) => segment.startsWith("e2e-");
const isTestOnlyPath = (path) => path.split("/").some(isTestOnlySegment);
const KEY_PATTERN = /^[a-z0-9-]+$/;

/** Reads the pageSeo object literal from a seo.ts source file. Returns null when there is no pageSeo export. */
function readPageSeo(source, file) {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  for (const statement of sf.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    if (!statement.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    for (const decl of statement.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || decl.name.text !== "pageSeo" || !decl.initializer) continue;
      let init = decl.initializer;
      while (ts.isAsExpression(init) || ts.isSatisfiesExpression(init)) init = init.expression;
      if (!ts.isObjectLiteralExpression(init)) return null;
      const values = {};
      for (const prop of init.properties) {
        if (!ts.isPropertyAssignment(prop) || !ts.isIdentifier(prop.name)) continue;
        const v = prop.initializer;
        if (ts.isStringLiteralLike(v)) values[prop.name.text] = v.text;
        else if (v.kind === ts.SyntaxKind.TrueKeyword) values[prop.name.text] = true;
        else if (v.kind === ts.SyntaxKind.FalseKeyword) values[prop.name.text] = false;
        else if (v.kind === ts.SyntaxKind.NullKeyword) values[prop.name.text] = null;
      }
      return values;
    }
  }
  return null;
}

/** True when the page exports generateMetadata and that function calls getPageMetadata(pageSeo.key) or the same literal key. */
function readIntegration(source, file, key) {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let exportsMetadata = false;
  let callsHelper = false;
  const visit = (node) => {
    if (ts.isFunctionDeclaration(node) && node.name?.text === "generateMetadata" && node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) exportsMetadata = true;
    if (ts.isVariableStatement(node) && node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
      for (const d of node.declarationList.declarations) if (ts.isIdentifier(d.name) && d.name.text === "generateMetadata") exportsMetadata = true;
    }
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "getPageMetadata" && node.arguments.length === 1) {
      const arg = node.arguments[0];
      const isKeyRef = ts.isPropertyAccessExpression(arg) && arg.getText(sf) === "pageSeo.key";
      const isLiteral = ts.isStringLiteralLike(arg) && arg.text === key;
      if (isKeyRef || isLiteral) callsHelper = true;
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return exportsMetadata && callsHelper;
}

/**
 * Walks the website routes. Route groups "(name)" are not part of the URL. Private "_x", dynamic "[x]", parallel "@x",
 * intercepting "(.x)" folders and the excluded names are never registered. Dynamic templates are reported so that
 * nothing silently disappears.
 */
export function discoverAppPages(appDir = APP_WEBSITE_DIR) {
  const pages = [];
  const excluded = [];

  const walk = (dir, segments) => {
    const pageFile = join(dir, "page.tsx");
    if (existsSync(pageFile)) {
      const route = "/" + segments.join("/");
      const reason = segments.some((s) => EXCLUDED_SEGMENTS.has(s)) ? "excluded folder" : segments.some(isTestOnlySegment) ? "test-only route" : null;
      if (reason) excluded.push({ path: route, reason });
      else pages.push(loadPage(dir, pageFile, segments, route));
    }
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const name = entry.name;
      const next = join(dir, name);
      if (name.startsWith("(.") || name.startsWith("(..")) {
        excluded.push({ path: "/" + [...segments, name].join("/"), reason: "intercepting route" });
      } else if (name.startsWith("(") && name.endsWith(")")) {
        walk(next, segments);
      } else if (name.startsWith("_")) {
        excluded.push({ path: "/" + [...segments, name].join("/"), reason: "private folder" });
      } else if (name.startsWith("@")) {
        excluded.push({ path: "/" + [...segments, name].join("/"), reason: "parallel route" });
      } else if (name.includes("[")) {
        excluded.push({ path: "/" + [...segments, name].join("/"), reason: "unresolved dynamic route template" });
      } else {
        walk(next, [...segments, name]);
      }
    }
  };

  if (existsSync(appDir)) walk(appDir, []);
  return { pages, excluded };
}

function loadPage(dir, pageFile, segments, route) {
  const pageSource = readFileSync(pageFile, "utf8");
  const seoFile = join(dir, "seo.ts");
  const pageSeo = existsSync(seoFile) ? readPageSeo(readFileSync(seoFile, "utf8"), seoFile) : null;
  const key = typeof pageSeo?.key === "string" ? pageSeo.key : route === "/" ? "home" : segments.join("-");
  const name = typeof pageSeo?.name === "string" ? pageSeo.name : key.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
  const seoIntegrated = pageSeo !== null && pageSeo.key === key && readIntegration(pageSource, pageFile, key);
  return {
    key,
    name,
    path: route,
    status: "active",
    seoIntegrated,
    defaults: {
      title: typeof pageSeo?.title === "string" ? pageSeo.title : name,
      description: typeof pageSeo?.description === "string" ? pageSeo.description : null,
      indexable: pageSeo?.indexable !== false,
      follow: pageSeo?.follow !== false,
    },
  };
}

/**
 * Combines the discovered routes with the planned list and the previous manifest. Pages in the previous manifest that
 * are no longer discovered become "retired", keeping their key, so saved SEO overrides are not orphaned.
 */
export function buildManifestPages({ discovered, previousPages = [] }) {
  const byKey = new Map();
  const byPath = new Map();
  const add = (page) => {
    if (byKey.has(page.key)) throw new Error(`Duplicate page key "${page.key}" (${byKey.get(page.key).path} and ${page.path})`);
    if (byPath.has(page.path)) throw new Error(`Duplicate route "${page.path}" (keys ${byPath.get(page.path)} and ${page.key})`);
    if (!KEY_PATTERN.test(page.key)) throw new Error(`Invalid page key "${page.key}" for ${page.path}. Use lowercase letters, digits and hyphens.`);
    byKey.set(page.key, page);
    byPath.set(page.path, page.key);
  };

  for (const page of discovered) add(page);

  for (const planned of PLANNED_PAGES) {
    if (byKey.has(planned.key) || byPath.has(planned.path)) continue; // built pages win over the plan
    add({ ...planned, status: "planned", seoIntegrated: false, defaults: { title: planned.name, description: null, indexable: true, follow: true } });
  }

  for (const previous of previousPages) {
    if (isTestOnlyPath(previous.path) || byKey.has(previous.key) || byPath.has(previous.path)) continue;
    add({ ...previous, status: "retired", seoIntegrated: false });
  }

  return [...byKey.values()].sort((a, b) => statusRank(a.status) - statusRank(b.status) || a.path.localeCompare(b.path));
}

function statusRank(status) {
  return status === "active" ? 0 : status === "planned" ? 1 : 2;
}

/** The problems that make --check fail. Empty when the manifest may be used as it is. */
export function checkPages(pages, committedPages) {
  const problems = [];
  for (const page of pages) {
    if (page.status === "active" && !page.seoIntegrated) {
      problems.push(`${page.path} (${page.key}) is an active page but does not export pageSeo and generateMetadata calling getPageMetadata(pageSeo.key). See docs/STATIC-PAGE-SEO.md.`);
    }
  }
  if (JSON.stringify(pages) !== JSON.stringify(committedPages)) {
    problems.push("The page manifest is out of date. Run \"npm run seo:sync-pages\" in frontend/ and commit src/generated/public-pages.json.");
  }
  return problems;
}

function readCommitted(file = MANIFEST_FILE) {
  if (!existsSync(file)) return { pages: [], generatedAt: null };
  const raw = JSON.parse(readFileSync(file, "utf8"));
  return { pages: raw.pages ?? [], generatedAt: raw.generatedAt ?? null };
}

export function run(argv = process.argv.slice(2), { appDir = APP_WEBSITE_DIR, manifestFile = MANIFEST_FILE } = {}) {
  const check = argv.includes("--check");
  const committed = readCommitted(manifestFile);
  const { pages: discovered, excluded } = discoverAppPages(appDir);
  const pages = buildManifestPages({ discovered, previousPages: committed.pages });

  if (check) {
    const problems = checkPages(pages, committed.pages);
    for (const item of excluded) console.log(`note: not registered: ${item.path} (${item.reason})`);
    if (problems.length > 0) {
      for (const p of problems) console.error(`error: ${p}`);
      return 1;
    }
    console.log(`Public pages OK: ${pages.filter((p) => p.status === "active").length} active, ${pages.filter((p) => p.status === "planned").length} planned.`);
    return 0;
  }

  const unchanged = JSON.stringify(pages) === JSON.stringify(committed.pages);
  if (!unchanged) {
    const manifest = { generatedAt: new Date().toISOString(), pages };
    mkdirSync(dirname(manifestFile), { recursive: true });
    writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
  }
  const count = (s) => pages.filter((p) => p.status === s).length;
  console.log(
    `${unchanged ? "Manifest unchanged" : "Manifest written"}: ${count("active")} active, ${count("planned")} planned, ${count("retired")} retired.`,
  );
  for (const page of pages.filter((p) => p.status === "active" && !p.seoIntegrated)) {
    console.warn(`warning: ${page.path} is not connected to the SEO helper yet.`);
  }
  for (const item of excluded) console.log(`note: not registered: ${item.path} (${item.reason})`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = run();
}
