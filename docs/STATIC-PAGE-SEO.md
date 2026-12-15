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

## 2. Registry

`backend/src/config/static-pages.ts` lists every static page the SEO module knows. Each entry has:

- `key` (stable DB identifier), `name` (display name), `path` (the approved route).
- `status`: `implemented` (a Next.js route exists) or `planned` (the admin shows it, the public API and sitemap ignore it).
- `defaults`: default title, description, `indexable`, `follow`.

Adding an entry makes its settings available in the admin. **It does not create a route.** Create the Next.js page in `frontend/src/app/...` and only then set `status: "implemented"`.

Only approved routes are listed. Careers and individual service pages are not in the registry because no approved route exists for them yet.

## 3. API

Admin endpoints require a signed-in user with `seo:manage` (admin role only; editors do not have it). They use the existing auth, CSRF, origin check and admin rate limit.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/admin/seo/pages` | List: name, path, status, effective title, indexing, override flag, version. |
| GET | `/api/admin/seo/pages/:pageKey` | Defaults, globals, overrides, effective values, version. |
| PATCH | `/api/admin/seo/pages/:pageKey` | Body includes `expectedVersion` (required). Other fields are optional. A stale version returns 409. |
| DELETE | `/api/admin/seo/pages/:pageKey?expectedVersion=N` | Resets overrides (deletes the row). Never deletes the page. A stale version returns 409. |

Public endpoints (read-only, rate limited with the public read limit, never return internal fields):

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/seo/pages` | Implemented pages only, with `sitemapEligible` and `updatedAt`. |
| GET | `/api/seo/pages/:pageKey` | Resolved metadata for one implemented page. Planned or unknown keys return 404. |

Every save or reset writes an activity log entry (`seo.updated` or `seo.reset`). The log records field names only, never the values.

## 4. Admin workflow

- `/admin/seo`: searchable list with a status filter (all, implemented, planned, custom, defaults). Shows the current title, indexing and last update. Edit opens the editor.
- `/admin/seo/[pageKey]`: General (title, description with search preview and length guides), Social (Open Graph and Twitter text and images, card type, previews), Advanced (canonical URL, index and follow).
- Images are chosen from the media library. Images in use for SEO are protected from deletion (section 8).
- Save sends `expectedVersion`. On a conflict the editor shows a message and a Reload button. Reset asks for confirmation.
- Unsaved edits warn on navigation and on tab close.
- Empty fields mean "use the default". The editor shows the current default under each field.
- Verification tokens (Google, Bing) are set on `/admin/settings`. Only the token itself is accepted (8 to 128 letters, numbers, `-` or `_`). No HTML or scripts.

## 5. Metadata for pages

Server-side helper: `frontend/src/lib/seo/metadata.ts`, `getPageMetadata(pageKey)`.

```ts
// frontend/src/app/(website)/page.tsx
export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata("home");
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

- `frontend/src/app/sitemap.ts`: lists the implemented static pages that the API marks eligible (indexable and not a canonical copy). Planned pages are never listed.
- Blog and project detail routes do not exist on the site yet, so they are not listed. Add them when those routes exist, using the published public lists and the same rules (no drafts, archived, future-scheduled or noindex items).
- No `lastModified` is sent. The SEO row time is not the content change time, so it would be a fake date.
- `frontend/src/app/robots.ts`: when indexing is on, allows the public site and disallows `/admin`, `/api` and `/cms-revalidate`, and points to the sitemap. When it is off, disallows everything.

## 10. Media protection

`backend/src/services/media.service.ts` counts `page_seo` rows through `og_image_id` and `twitter_image_id`. A file used as a social image shows as in use, and deleting it returns 409 until the SEO setting is changed or reset. The integration test `static page SEO` covers this.

## 11. Adding a new static page

1. Create the route under `frontend/src/app/...`.
2. Add an entry to `backend/src/config/static-pages.ts` with a stable `key`, the `path`, and `status: "planned"` until the page is live.
3. In the page file, export `generateMetadata` that returns `getPageMetadata("<key>")`.
4. When the page is live, change `status` to `"implemented"`. It then appears in the public list and the sitemap.
5. Add the key to tests only if the page changes the public list (the integration test checks the sitemap list).

## 12. Migration

`database/migrations/003_page_seo.sql` is applied to `bimgrafx_test` only. The main database `bimgrafx` still has migrations 001 and 002 only, so `page_seo` is missing there and the public SEO endpoint returns 500 (the frontend then uses its fallback).

Apply to the main database only with approval:

```bash
cd backend
npm run db:migrate -- --dry-run
npm run db:migrate -- --target=bimgrafx
```

The migration is additive and does not roll back 002.

## 13. Verification performed

- Backend: `npm run test` (44 unit tests pass), `npm run test:integration` (72 pass, including 12 SEO tests), backend `npm run typecheck`.
- Frontend: `npm run typecheck`, `npm run lint`, production build (`NEXT_DIST_DIR=.next-build npm run build`).
- Playwright: full suite (37 passed, 1 skipped, the existing tablet navigation test) and the new `e2e/tests/seo.spec.ts` (list, planned editor, save then reset).
- Rendered metadata checked against a test backend on `bimgrafx_test` with one homepage override: title, description, robots, canonical, `og:url`, OG and Twitter text, the JSON-LD graph, `robots.txt` and the sitemap. The sitemap contained only the homepage.
- Not verified: OG image URL resolution (no image row was used in that check), verification meta tags with a real token (settings were not changed), and the production cache revalidation behaviour (section 8).
