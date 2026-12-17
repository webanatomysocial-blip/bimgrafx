# Static page SEO

Written for: the developers who add or change public pages, and the admins who edit SEO in `/admin/seo`.

This covers the per-page SEO overrides for the static site, how they reach the public pages, how they are cached and how they affect the sitemap and robots rules. Blog and portfolio SEO are separate and are not changed here.

## 1. What is stored

Table `page_seo` (migration `database/migrations/003_page_seo.sql`, non-destructive, `CREATE TABLE IF NOT EXISTS`).

| Column | Notes |
| --- | --- |
| `id` | Primary key. |
| `page_key` | Unique. The stable key from the registry (for example `home`). This is the identifier; a route can change without losing its settings. |
| `meta_title`, `meta_description` | Override the code default. `NULL` means "use the default". |
| `canonical_url` | Optional. Must be on the configured origin (see section 6). |
| `robots_index`, `robots_follow` | `TINYINT(1)`. `NULL` means "use the code default". |
| `og_title`, `og_description`, `og_image_id` | Open Graph. The image is a `media` row with an FK (`ON DELETE SET NULL`). |
| `twitter_title`, `twitter_description`, `twitter_image_id` | Twitter. Same image rule. |
| `twitter_card_type` | `summary` or `summary_large_image`; `NULL` means automatic. |
| `version` | Starts at 1. Every save and reset must send the version it read (optimistic concurrency). |
| `updated_by` | FK to `users`, `ON DELETE SET NULL`. Never returned by the public API. |
| `created_at`, `updated_at` | Timestamps. |

A row only exists once a page has an override. Deleting the row (reset) returns the page to its defaults. The page itself is never deleted.

Global values are not in this table. They come from the existing settings: `siteName`, `defaultSeoTitle`, `defaultSeoDescription`, `defaultSocialImageId`, and the new verification tokens `googleSiteVerification` and `bingSiteVerification` (`settings` table).

## 2. Page registry (discovered from the routes)

The list of public pages is not typed by hand. It is generated from the Next.js routes:

- **Source of truth:** the page folders under `frontend/src/app/(website)/`. A public page is a folder with a `page.tsx`. Route groups such as `(website)` are not part of the URL.
- **Generator:** `frontend/scripts/sync-public-pages.mjs` (TypeScript compiler API). It writes `frontend/src/generated/public-pages.json`, which is committed.
- **Reader:** `backend/src/config/static-pages.ts` loads that file at startup and validates it. The admin "Sync pages" action re-reads it without a restart.

Each manifest entry has:

- `key`: the stable identifier stored in `page_seo.page_key` (for example `home`). Never rename a key once it has saved overrides.
- `name`, `path`: display name and the URL.
- `status`: `active` (a route exists), `planned` (in the plan, no route yet), or `retired` (the route was removed; its key and saved overrides are kept).
- `seoIntegrated`: true when the page exports `generateMetadata` and calls `getPageMetadata(pageSeo.key)`.
- `defaults`: title, description, `indexable`, `follow`.

Rules the generator applies:

- Excluded, and reported by `npm run seo:check-pages` as "not registered": private folders (`_name`), dynamic templates (`[slug]`, which keep their own SEO fields on the record), parallel and intercepting routes, and the `api`, `admin`, `preview` and `cms-revalidate` folders.
- Planned pages (about, services, portfolio, blog, contact) are listed in `PLANNED_PAGES` in the script. A built page at the same key or path replaces the planned entry.
- A page that disappears from `src/app` becomes `retired` on the next sync. Nothing is deleted.
- Duplicate keys or routes stop the generator with an error.

The homepage identity lives in `frontend/src/app/(website)/seo.ts`. Route files cannot export extra names, so every page keeps its SEO identity in a sibling `seo.ts`.

Only approved routes are listed. Careers and individual service pages are not listed because no route exists for them yet.

The same manifest also gates navigation. `frontend/src/lib/website/routes.ts` reads `public-pages.json` and treats a route as live only when its status is `active`. Menu and footer links to a route that is not active render as plain text, so no navigation item leads to a 404. Route details are in [PUBLIC-ROUTES.md](PUBLIC-ROUTES.md).

## Outage behaviour

Metadata, site settings and the sitemap read the API during the build. If the API cannot be reached:

- `next build` stops with the message `CMS API unreachable during the production build`. A build never stores fallback title, description, robots or settings as static pages. The helper is `frontend/src/lib/cms/fallback.ts`.
- At request time, a page that falls back renders live (`connection()`), so the fallback is not stored as the static page.
- Failed reads are not cached: `fetchPublic` throws, and Next never caches a thrown result.
- At request time, a temporary outage (refused connection, network error, 5xx) logs one warning with the error code, such as `CMS unavailable for site settings: ECONNREFUSED`, and uses the fallback for that request only. Other failures (401/403, other 4xx, a response that is not the `{ success, data }` envelope, code errors) are thrown and stay visible.
- The homepage Featured Projects and Latest Insights sections are left out during an outage. The Insights and Projects listings show the route's error state.
- In `npm run dev`, Next still reports a failed read on a cold cache, because a thrown result cannot be stored. The message names the failing request. Once the API is back, the next request is live again.

Verified in round 6: with the API down, the build fails with that message. With the API up, `/`, `/about` and `/contact` prerender as static (○) with their own metadata, and no `ECONNREFUSED` line appears in the build output.

## 3. API

Admin endpoints require a signed-in user with `seo:manage` (admin role only; editors do not have it). They use the existing auth, CSRF, origin check and admin rate limit.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/admin/seo/pages` | List: name, path, status, `seoIntegrated`, effective title, indexing, override flag, version. |
| POST | `/api/admin/seo/pages/sync` | Re-reads the page manifest from disk. Returns a summary (total, active, planned, retired, added, removed). Saved overrides are kept. Logs `seo.pages_synced` and revalidates `seo`. |
| GET | `/api/admin/seo/pages/:pageKey` | Defaults, globals, overrides, effective values, version. |
| PATCH | `/api/admin/seo/pages/:pageKey` | Body includes `expectedVersion` (required). Other fields are optional. A stale version returns 409. |
| DELETE | `/api/admin/seo/pages/:pageKey?expectedVersion=N` | Resets overrides (deletes the row). Never deletes the page. A stale version returns 409. |

Public endpoints (read-only, rate limited with the public read limit, never return internal fields):

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/seo/pages` | Active pages only, with `sitemapEligible` and `updatedAt`. |
| GET | `/api/seo/pages/:pageKey` | Resolved metadata for one active page. Planned, retired or unknown keys return 404. |

Every save or reset writes an activity log entry (`seo.updated` or `seo.reset`). The log records field names only, never the values.

## 4. Admin workflow

- `/admin/seo`: searchable list with a status filter (all, active, planned, retired, custom, defaults, not connected to SEO). Columns: page, URL (with an Open page link for active pages), status, SEO title, SEO settings (custom or defaults), indexing, last updated, and Edit. An active page without `seoIntegrated` shows "Not connected to SEO".
- "Sync pages" re-reads the manifest and reports what was added or removed. Run `npm run seo:sync-pages` first if the routes changed.
- `/admin/seo/[pageKey]`: General (title, description with search preview and length guides), Social (Open Graph and Twitter text and images, card type, previews), Advanced (canonical URL, index and follow).
- Images are chosen from the media library. Images in use for SEO are protected from deletion (section 10).
- Save sends `expectedVersion`. On a conflict the editor shows a message and a Reload button. Reset asks for confirmation.
- Unsaved edits warn on navigation and on tab close.
- Empty fields mean "use the default". The editor shows the current default under each field.
- Verification tokens (Google, Bing) are set on `/admin/settings`. Only the token itself is accepted (8 to 128 letters, numbers, `-` or `_`). No HTML or scripts.

## 5. Metadata for pages

Server-side helper: `frontend/src/lib/seo/metadata.ts`, `getPageMetadata(pageKey)`. It is unchanged; every static page uses it.

```ts
// frontend/src/app/(website)/seo.ts          SEO identity and code defaults (key is stored in the DB)
export const pageSeo = { key: "home", name: "Homepage", title: "Bimgrafx", description: "...", indexable: true, follow: true };

// frontend/src/app/(website)/page.tsx
import { pageSeo } from "./seo";
export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata(pageSeo.key);
}
```

The helper:

- Reads the resolved values from `GET /api/seo/pages/:pageKey` through the cached `getSeoPage()` (`frontend/src/lib/cms/cached.ts`).
- Uses the title as an absolute title (the layout template is not applied twice).
- Builds the canonical from the override (only if it is on the site origin) or from the page path.
- Turns image URLs (`/uploads/...`) into absolute URLs on the site origin.
- Sets Open Graph, Twitter (card type and image), robots and the verification meta tags.
- Adds Organization and WebSite JSON-LD in the website layout (`SiteStructuredData`), from approved settings only. Serialized with `serializeJsonLd`, which escapes `<`, `>`, `&` and the line separators.

Typed JSON-LD builders for Service and Article/BlogPosting are in `frontend/src/lib/seo/structured-data.ts`. They are not used yet, because no service or article pages exist on the site.

## 6. Environment

| Variable | Where | Meaning |
| --- | --- | --- |
| `PUBLIC_SITE_URL` | API | The canonical origin. Canonical overrides must be on it. Without it, canonical overrides are refused (422). |
| `SITE_URL` | Frontend (server only) | The same origin, for example `https://www.example.com`. Production requires `https`. |
| `SEO_INDEXING_ENABLED` | Frontend | Must be `true` before anything is indexed. Any other value (staging) makes every page `noindex`, `nofollow`, blocks `robots.txt` (`Disallow: /`) and returns an empty sitemap. |

If `SITE_URL` is missing or invalid in production, the site is treated as not indexable. Development falls back to `http://localhost:3000`. Production never falls back to localhost.

## 7. Fallback rules

Resolution order for each field: admin override, then code default in the registry, then the global setting, then the site name.

- Open Graph title and description fall back to the resolved page title and description. The image falls back to the default social image.
- Twitter title and description fall back to the Open Graph values. The image falls back to the Open Graph image. The card is `summary_large_image` when an image exists, else `summary`, unless an override sets it.
- Robots: override, then the registry default, then `noindex` for planned or unknown pages. The environment gate (section 6) can only make a page less indexable.
- If the CMS cannot be read, `getPageMetadata` returns a generic title (`Bimgrafx`). It is indexed only if the environment gate is on. The error type is logged, never the message.

## 8. Cache and revalidation

- Public reads (`getSeoPage`, `getSeoPages`) use `"use cache"` with a 300 second window and tags `seo` and `seo:<pageKey>`.
- Every save or reset sends `["seo", "seo:<pageKey>"]` to `/cms-revalidate` (the protected route, shared secret). Because `seo` is always sent, the sitemap refreshes when indexability changes.
- If the revalidation call fails, the error is logged safely and the saved SEO is kept (no rollback). The time window is the fallback.
- Tag names are validated on both sides with the same pattern (`backend/src/services/revalidation.service.ts` and `frontend/src/lib/cms/tags.ts`).
- Known limit: the sitemap is a static route. Whether the sitemap regenerates immediately after a tag is revalidated has not been checked on a deployed production build.

## 9. Sitemap and robots

- `frontend/src/app/sitemap.ts`: lists the active static pages that the API marks eligible (indexable and not a canonical copy). Planned and retired pages are never listed, and a page with `noindex` is not listed.
- Blog and project detail routes do not exist on the site yet, so they are not listed. Add them when those routes exist, using the published public lists and the same rules (no drafts, archived, future-scheduled or noindex items).
- No `lastModified` is sent. The SEO row time is not the content change time, so it would be a fake date.
- `frontend/src/app/robots.ts`: when indexing is on, allows the public site and disallows `/admin`, `/api` and `/cms-revalidate`, and points to the sitemap. When it is off, disallows everything.

## 10. Media protection

`backend/src/services/media.service.ts` counts `page_seo` rows through `og_image_id` and `twitter_image_id`. A file used as a social image shows as in use, and deleting it returns 409 until the SEO setting is changed or reset. The integration test `static page SEO` covers this.

## 11. Developer workflow: adding a public page

1. Create the page: `frontend/src/app/(website)/<path>/page.tsx`. Use the shared components and the existing navigation content.
2. Define the stable SEO identity and code defaults in a sibling `seo.ts`: `export const pageSeo = { key, name, title, description, indexable, follow }`. The key is permanent.
3. Connect the shared helper: export `generateMetadata` in `page.tsx` that returns `getPageMetadata(pageSeo.key)`.
4. Sync the manifest: `npm run seo:sync-pages` in `frontend/` (also runs on `npm run dev`). Commit `src/generated/public-pages.json` with the page.
5. The page appears in `/admin/seo` as active (and "Not connected to SEO" until step 3 is correct).
6. Admins can now change its title, description, social fields and indexing. Those changes do not need a rebuild.
7. The sitemap includes it when it is active and indexable. The page itself still needs a deployment, because it is code.

Checks: `npm run seo:check-pages` (in `frontend/`) fails when the manifest is stale or an active page is not connected. `npm run build` runs the same check first (`prebuild`). `npm run test:seo-pages` tests the discovery rules.

## 12. Migration

`database/migrations/003_page_seo.sql` is applied to the local development database `bimgrafx` (2026-12-15, with a backup taken first) and to `bimgrafx_test` by the test suites. Production has not been migrated; apply it there only with approval.

To apply to another database:

```bash
cd backend
npm run db:migrate -- --dry-run
npm run db:migrate -- --target=bimgrafx
```

The migration is additive and does not roll back 002. Without `page_seo`, the public SEO endpoint returns 500 and the frontend uses its fallback.

## 13. Verification performed

Run on 2026-12-15 on branch `feature/public-website`.

- Backend: `npm run test` (46 unit tests pass, including manifest loading, invalid or duplicate manifests and reload), `npm run test:integration` (73 pass on `bimgrafx_test`, including the sync endpoint: 401 anonymous, 403 editor, 200 admin), backend `npm run typecheck`, backend `tsc` build.
- Frontend: `npm run typecheck`, `npm run lint` (clean), `npm run test:seo-pages` (11 discovery and manifest tests), `npm run seo:check-pages`, production build (`NEXT_DIST_DIR=.next-build npm run build`, which runs the `prebuild` check first).
- Playwright: full suite 42 passed, 1 skipped (the existing tablet navigation test). `e2e/tests/seo.spec.ts` covers the list, Open page link, Sync pages, planned editor, homepage save then reset, and the rendered `<title>` after save and after reset.
- Public API on the local development database `bimgrafx`: `GET /api/seo/pages` returns only the homepage, sitemap-eligible.
- Not verified: OG and Twitter image URL resolution on a rendered page (the integration test checks the URL in the API), verification meta tags with a real token, noindex removing a page from a rendered sitemap (the logic is unit-level only, and the dev stack has indexing off, so its sitemap is empty by design), and the production cache revalidation behaviour (section 8). The admin SEO page was checked only in the test database, not in a browser against the main database.
