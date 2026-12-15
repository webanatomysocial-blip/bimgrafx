# Public website integration guide

Written for: the developer who builds the public Next.js website on top of this CMS.

**Status.** The public API below is implemented and covered by integration tests (`backend/tests/integration/api.test.ts`, "public content API", "public project order", "projects: a failed save changes nothing"). The examples in this file were captured from a running API against the disposable test database. The public website itself is **not built yet**. Anything in this file that a public page has not exercised is labelled *not yet verified by a page*.

---

## 1. How the public site talks to the API

- The **Express API** is the only data source. Base path: `/api`. Health check: `GET /api/health`.
- The public site should **fetch on the server** (Server Components, Route Handlers) from `BACKEND_URL`. The API accepts browser requests only from `FRONTEND_URL` (CORS and origin checks), so browser-side fetching of public data is not the intended path.
- `frontend/next.config.ts` rewrites `/api/:path*` and `/uploads/:path*` to `BACKEND_URL`. Because of that, the public site can use same-origin paths such as `/uploads/blogs/…webp` in the browser.
- `BACKEND_URL` is read by the server at runtime in development and **at build time in production** (see `docs/DEPLOYMENT.md`). Use a server-only variable, not `NEXT_PUBLIC_*`.

### Response envelope

Successful responses:

```json
{ "success": true, "message": "Blog retrieved", "data": { } }
```

List responses add `pagination`:

```json
{ "success": true, "data": [], "pagination": { "page": 1, "limit": 20, "total": 0, "totalPages": 1 } }
```

Errors:

| Status | When | Body |
|---|---|---|
| 404 | Unknown or unpublished slug | `{ "success": false, "message": "Blog not found", "errors": [] }` |
| 422 | Invalid query parameter | `{ "success": false, "message": "Validation failed", "errors": [{ "field": "limit", "message": "Too big: expected number to be <=100" }] }` |
| 429 | More than 600 `/api` requests per minute from one client IP, or too many login attempts | see the warning in section 10 |
| 5xx | Server or database failure | `{ "success": false, "message": "…" }` |

Public endpoints never return drafts, archived items, or items whose `publishedAt` is in the future.

---

## 2. Endpoints

### Blogs

| Method and path | Query parameters | Returns |
|---|---|---|
| `GET /api/blogs` | `page` (default 1), `limit` (1–100, default 20), `q` (text, max 120), `category` (category **slug**), `tag` (tag **slug**), `featured` (`true`/`false`), `sort` (`published_at` default, or `title`), `order` (`asc`/`desc`, default `desc`) | `BlogSummary[]` + `pagination` |
| `GET /api/blogs/categories` | none | `TaxonomyCount[]` |
| `GET /api/blogs/:slug` | none | `BlogDetail` (404 if not public) |
| `GET /api/blogs/:slug/related` | `limit` (1–10, default 3) | `BlogSummary[]` |

Related posts: other public posts, same category first, then newest first. The current post is excluded.

### Portfolio (projects)

| Method and path | Query parameters | Returns |
|---|---|---|
| `GET /api/projects` | `page`, `limit`, `q`, `category` (slug), `country` (text), `year` (1900–2100), `service` (slug), `featured` (`true`/`false`), `sort` (`display_order` default, `published_at`, `title`), `order` (`asc` default, or `desc`) | `ProjectSummary[]` + `pagination` |
| `GET /api/projects/filters` | none | `{ countries: string[], years: number[] }` |
| `GET /api/projects/categories` | none | `TaxonomyCount[]` |
| `GET /api/projects/:slug` | none | `ProjectDetail` (404 if not public) |
| `GET /api/projects/:slug/related` | `limit` (1–10, default 3) | `ProjectSummary[]` |

The default portfolio order is `displayOrder` ascending. Editors change it in the admin list; the public API follows it (test: "public project order").

### Services and site settings

| Method and path | Returns |
|---|---|
| `GET /api/services` | `TaxonomyCount[]` (services with a public count) |
| `GET /api/settings` | `SiteSettings` |

*Services: the response uses the same mapper as the categories endpoints. The list was empty in the test data, so the shape is confirmed by code, not by a captured response.*

### Featured content

- Blogs: `GET /api/blogs?featured=true` returns posts with `isFeatured: true`.
- Projects: `GET /api/projects?featured=true` returns projects with `isFeatured: true`.

---

## 3. JSON examples (captured)

### `GET /api/blogs?limit=2`

```json
{
  "success": true,
  "data": [
    {
      "id": 2,
      "title": "Editor draft mxodvj44",
      "slug": "editor-draft-mxodvj44",
      "excerpt": "A short sample summary.",
      "status": "published",
      "isFeatured": false,
      "readingTimeMinutes": 0,
      "publishedAt": "2026-12-14T07:33:51.000Z",
      "updatedAt": "2026-12-15T07:33:51.000Z",
      "version": 1,
      "createdAt": "2026-12-15T07:32:03.000Z",
      "category": { "id": 1, "name": "Studio notes", "slug": "studio-notes" },
      "author": { "id": 2, "name": "E2E Editor" },
      "featuredImage": null,
      "tags": []
    }
  ],
  "pagination": { "page": 1, "limit": 2, "total": 1, "totalPages": 1 }
}
```

*`readingTimeMinutes` is 0 here only because this row was written directly to the database. Saves through the admin compute it.*

### `GET /api/blogs/editor-draft-mxodvj44`

```json
{
  "success": true,
  "message": "Blog retrieved",
  "data": {
    "id": 2,
    "title": "Editor draft mxodvj44",
    "slug": "editor-draft-mxodvj44",
    "excerpt": "A short sample summary.",
    "status": "published",
    "isFeatured": false,
    "readingTimeMinutes": 0,
    "publishedAt": "2026-12-14T07:33:51.000Z",
    "updatedAt": "2026-12-15T07:33:51.000Z",
    "version": 1,
    "createdAt": "2026-12-15T07:32:03.000Z",
    "category": { "id": 1, "name": "Studio notes", "slug": "studio-notes" },
    "author": { "id": 2, "name": "E2E Editor" },
    "featuredImage": null,
    "tags": [],
    "content": "<h2>Sample heading</h2><p>Sample body text with a <a href=\"https://example.com\">link</a>.</p>",
    "seo": { "title": null, "description": null, "canonicalUrl": null, "ogTitle": null, "ogDescription": null, "socialImage": null }
  }
}
```

### `GET /api/blogs/categories`

```json
{ "success": true, "message": "Blog categories", "data": [ { "id": 1, "name": "Studio notes", "slug": "studio-notes", "count": 1 } ] }
```

### `GET /api/projects/e2e-order-first-mxodvmsb` (detail)

```json
{
  "success": true,
  "message": "Project retrieved",
  "data": {
    "id": 2,
    "title": "E2E order first mxodvmsb",
    "slug": "e2e-order-first-mxodvmsb",
    "excerpt": "Summary for E2E order first mxodvmsb.",
    "status": "published",
    "isFeatured": false,
    "displayOrder": 0,
    "clientName": null,
    "location": null,
    "country": null,
    "projectYear": null,
    "projectArea": null,
    "publishedAt": "2026-12-15T07:32:07.000Z",
    "updatedAt": "2026-12-15T07:32:07.000Z",
    "version": 1,
    "createdAt": "2026-12-15T07:32:07.000Z",
    "category": null,
    "coverImage": null,
    "services": [],
    "description": "",
    "categoryId": null,
    "coverImageId": null,
    "socialImageId": null,
    "socialImage": null,
    "serviceIds": [],
    "gallery": [],
    "seoTitle": null,
    "seoDescription": null,
    "canonicalUrl": null,
    "ogTitle": null,
    "ogDescription": null,
    "seo": { "title": null, "description": null, "canonicalUrl": null, "ogTitle": null, "ogDescription": null, "socialImage": null }
  }
}
```

### `GET /api/projects/filters`

```json
{ "success": true, "message": "Project filters", "data": { "countries": [], "years": [] } }
```

### `GET /api/settings`

```json
{
  "success": true,
  "message": "Site settings",
  "data": {
    "siteName": "Bimgrafx",
    "siteDescription": null,
    "contactEmail": null,
    "contactPhone": null,
    "officeAddress": null,
    "socialLinks": [],
    "defaultSeoTitle": null,
    "defaultSeoDescription": null,
    "defaultSocialImage": null,
    "defaultLogo": null,
    "blogPageSize": 9,
    "portfolioPageSize": 12
  }
}
```

### Errors (captured)

```text
GET /api/blogs/does-not-exist            → 404 {"success":false,"message":"Blog not found","errors":[]}
GET /api/projects/does-not-exist         → 404 {"success":false,"message":"Project not found","errors":[]}
GET /api/blogs?limit=500                 → 422 {"success":false,"message":"Validation failed","errors":[{"field":"limit","message":"Too big: expected number to be <=100"}]}
```

---

## 4. TypeScript interfaces

These match the captured responses. Put them in `lib/cms/types.ts` on the public site.

```ts
export interface ApiSuccess<T> {
  success: true;
  message?: string;
  data: T;
  pagination?: Pagination;
}

export interface ApiFailure {
  success: false;
  message: string;
  errors: { field: string; message: string }[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Category, tag, service or author reference embedded in other objects. */
export interface TaxonomyRef {
  id: number;
  name: string;
  slug: string;
}

/** Items returned by the category and service lists. `count` is the number of public items. */
export interface TaxonomyCount extends TaxonomyRef {
  count: number;
}

/** Image as the public API returns it. `url` and `thumbnailUrl` are same-origin paths such as /uploads/blogs/x.webp. */
export interface PublicImage {
  id: number;
  url: string;
  thumbnailUrl: string | null;
  altText: string | null;
  width: number | null;
  height: number | null;
}

export interface GalleryItem extends PublicImage {
  caption: string | null;
  order: number;
}

export interface Seo {
  title: string | null;
  description: string | null;
  canonicalUrl: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  socialImage: PublicImage | null;
}

export interface BlogSummary {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  status: "published";
  isFeatured: boolean;
  readingTimeMinutes: number;
  publishedAt: string; // ISO 8601, UTC (ends in Z)
  updatedAt: string;
  version: number;
  createdAt: string;
  category: TaxonomyRef | null;
  author: { id: number; name: string } | null;
  featuredImage: PublicImage | null;
  tags: TaxonomyRef[];
}

export interface BlogDetail extends BlogSummary {
  content: string; // sanitized HTML, see section 6
  seo: Seo;
}

export interface ProjectSummary {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  status: "published";
  isFeatured: boolean;
  displayOrder: number;
  clientName: string | null;
  location: string | null;
  country: string | null;
  projectYear: number | null;
  projectArea: string | null;
  publishedAt: string;
  updatedAt: string;
  version: number;
  createdAt: string;
  category: TaxonomyRef | null;
  coverImage: PublicImage | null;
  services: TaxonomyRef[];
}

export interface ProjectDetail extends ProjectSummary {
  description: string; // sanitized HTML
  categoryId: number | null;
  coverImageId: number | null;
  socialImageId: number | null;
  socialImage: PublicImage | null;
  serviceIds: number[];
  gallery: GalleryItem[];
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  seo: Seo;
}

export interface SiteSettings {
  siteName: string;
  siteDescription: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  officeAddress: string | null;
  socialLinks: { label: string; url: string }[];
  defaultSeoTitle: string | null;
  defaultSeoDescription: string | null;
  defaultSocialImage: PublicImage | null;
  defaultLogo: PublicImage | null;
  blogPageSize: number;
  portfolioPageSize: number;
}
```

*`socialLinks` items are typed from the admin form and were empty in the captured data. Check the shape against a saved setting before relying on it.*

---

## 5. Media URLs

- Images: `url` and `thumbnailUrl` are **relative** `/uploads/…` paths. Use them as-is. The Next rewrite sends them to the API.
- Non-images (PDF, video): `url` and `thumbnailUrl` are `null` in API responses. Public content uses only images in the fields above.
- Thumbnails are 480 px WebP. The full image is WebP (originals are kept privately and are never served).
- `altText` is the editor's alt text. Render it as `alt`; use `""` only for decorative images.
- **Visibility rule:** a file is publicly readable only while published content uses it (featured or social image of a published blog, cover or gallery image of a published project, or a site default logo or social image). Otherwise `/uploads/…` returns 404 to anonymous visitors. Admin sessions can see every file.
- Use `next/image` with `width`/`height` from the API, or plain `<img>` with those attributes to avoid layout shift.

Example:

```tsx
import Image from "next/image";
import type { PublicImage } from "@/lib/cms/types";

export function CmsImage({ image, sizes }: { image: PublicImage; sizes?: string }) {
  if (!image.width || !image.height) return <img src={image.url} alt={image.altText ?? ""} />;
  return <Image src={image.url} alt={image.altText ?? ""} width={image.width} height={image.height} sizes={sizes} />;
}
```

*Not yet verified by a page: `next/image` with same-origin `/uploads` paths under this rewrite setup. Test this on the first public page.*

---

## 6. Rich text

- `content` (blogs) and `description` (projects) are HTML, sanitized by the server on save. The allowlist is: `h2`–`h6`, `p`, `br`, `hr`, `strong`, `em`, `u`, `s`, `code`, `pre`, `blockquote`, `ul`, `ol`, `li`, `a` (`href`, `title`, `target`, `rel`), `img` (`src`, `alt`, `width`, `height`, `title`), `figure`, `figcaption`, `table`, `thead`, `tbody`, `tr`, `th`, `td`, plus `text-align` styles. Scripts, event handlers, and `javascript:` links are removed.
- Render with `dangerouslySetInnerHTML` only for these fields, and only with the sanitized server output. Do not add other sources of HTML.
- Give rich-text output the same typography as the design. Do not reuse the admin `.rte-content` rules (they live under `.admin-root`).

---

## 7. SEO and metadata

- Each detail object has `seo`: `title`, `description`, `canonicalUrl`, `ogTitle`, `ogDescription`, `socialImage`. Project details also repeat some of these at the top level (`seoTitle`, `seoDescription`, `canonicalUrl`, `ogTitle`, `ogDescription`). Blog details only have `seo`.
- Use them in `generateMetadata`. Fall back to the post `title` and `excerpt`, then to `defaultSeoTitle`/`defaultSeoDescription` from settings.
- Use `canonicalUrl` as `alternates.canonical` when set.
- `publishedAt` is the date to show and to use in structured data (`datePublished`). `updatedAt` is the last change.

```ts
import type { Metadata } from "next";

export function metadataFor(item: { title: string; excerpt: string | null; seo: Seo }): Metadata {
  return {
    title: item.seo.title ?? item.title,
    description: item.seo.description ?? item.excerpt ?? undefined,
    alternates: item.seo.canonicalUrl ? { canonical: item.seo.canonicalUrl } : undefined,
    openGraph: {
      title: item.seo.ogTitle ?? item.seo.title ?? item.title,
      description: item.seo.ogDescription ?? item.seo.description ?? item.excerpt ?? undefined,
      images: item.seo.socialImage ? [item.seo.socialImage.url] : undefined,
    },
  };
}
```

---

## 8. Publication dates and scheduling

- `publishedAt` is an ISO 8601 UTC string (for example `2026-12-14T07:33:51.000Z`). Format it in the site's time zone when rendering.
- A post or project is public only when `status = published`, `publishedAt` is set, and `publishedAt <= now`. A future `publishedAt` is hidden until it passes (test: "public content API", future post).
- Publish times are stored to the whole second.

---

## 9. Server-side fetching and the cached read layer

The public site reads the API on the server. Browsers never call the Express API directly for public content, and no admin credentials are used.

**Files to create in the public site** (the admin repo ships no public code; these are the contract the public site should follow):

| File | Purpose |
|------|---------|
| `src/lib/cms/tags.ts` | Cache tag names. Must match `TAG_PATTERN` in `backend/src/services/revalidation.service.ts`. |
| `src/lib/cms/public-api.ts` | `fetchPublic` (uncached, for use inside cached functions), `fetchPreview` (uncached, with a session cookie), `toQuery`. |
| `src/lib/cms/cached.ts` | One `"use cache"` function per public read, each with its own `cacheLife` and `cacheTag`. |
| `src/app/cms-revalidate/route.ts` | Receives the backend's invalidation call (section 10). |

Pages must call the functions in `cached.ts`, never `fetchPublic` directly. Calling `fetchPublic` from a page bypasses the cache tags, so the page would never refresh after a CMS write.

Reference implementation of the two files that matter most (this is the code the public site should start from):

```ts
// src/lib/cms/public-api.ts (server only; keep CMS secrets out of NEXT_PUBLIC_* variables)
import type { Pagination } from "@/lib/api/types";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:5000";

export interface PublicEnvelope<T> {
  success: true;
  data: T;
  pagination?: Pagination;
}

export class PublicApiError extends Error {
  constructor(readonly status: number, path: string) {
    super(`CMS API responded ${status} for ${path}`);
  }
}

/** Uncached read. Call only from a "use cache" function. A 404 returns null; other failures throw, and Next never caches a thrown result. */
export async function fetchPublic<T>(path: string): Promise<PublicEnvelope<T> | null> {
  const res = await fetch(`${BACKEND_URL}/api${path}`, { headers: { accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw new PublicApiError(res.status, path);
  return (await res.json()) as PublicEnvelope<T>;
}

/** Admin or authenticated preview. Never cached. Forward only the visitor's own session cookie. */
export async function fetchPreview<T>(path: string, cookie: string): Promise<PublicEnvelope<T> | null> {
  const res = await fetch(`${BACKEND_URL}/api${path}`, { cache: "no-store", headers: { accept: "application/json", cookie } });
  if (res.status === 404) return null;
  if (!res.ok) throw new PublicApiError(res.status, path);
  return (await res.json()) as PublicEnvelope<T>;
}

export function toQuery(params: Record<string, string | number | boolean | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== "") search.set(key, String(value));
  const text = search.toString();
  return text ? `?${text}` : "";
}
```

```ts
// src/lib/cms/cached.ts (excerpt)
import { cacheLife, cacheTag } from "next/cache";
import type { BlogDetail } from "@/lib/api/types";
import { fetchPublic, type PublicEnvelope } from "./public-api";
import { blogTag } from "./tags";

export async function getBlog(slug: string): Promise<PublicEnvelope<BlogDetail> | null> {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("blogs", blogTag(slug));
  return fetchPublic<BlogDetail>(`/blogs/${encodeURIComponent(slug)}`);
}
```

The full set of functions (`getBlogs`, `getBlog`, `getRelatedBlogs`, `getBlogCategories`, `getProjects`, `getProject`, `getRelatedProjects`, `getProjectCategories`, `getServices`, `getSettings`) is the same shape. Each cached function sets its own `cacheLife` and `cacheTag`, because Next requires them inside the cached function. Arguments become part of the cache key, so pass only the query values the page uses (`toQuery` drops empty values so the key stays stable).

**Blog detail page (dynamic route, Server Component):**

```tsx
// src/app/(website)/blog/[slug]/page.tsx
import { notFound } from "next/navigation";
import { getBlog } from "@/lib/cms/cached";

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getBlog(slug); // null = unpublished, missing or future-dated
  if (!result) notFound();
  const post = result.data;
  return (
    <article>
      <h1>{post.title}</h1>
      <time dateTime={post.publishedAt ?? undefined}>{new Date(post.publishedAt ?? Date.now()).toLocaleDateString("en-GB")}</time>
      <div dangerouslySetInnerHTML={{ __html: post.content }} />
    </article>
  );
}
```

**Portfolio detail page** follows the same shape with `getProject(slug)`, `notFound()` on null, and `project.images` for the gallery.

**Server vs Client Components.**

- Server Components (default): every page that reads content, the detail pages, metadata, the header and footer. They call the cached functions and send HTML.
- Client Components (`"use client"`): only the interactive parts. Search boxes, category/tag filter selects and pagination controls. They update the URL query string (`?q=`, `?page=`) and let the server page re-read. Keep their state in the URL, so results are shareable and cacheable.
- Keep the Client boundary small. Never import a `cms/*` server function into a Client Component; pass the data in as props.
- Never expose `BACKEND_URL`, `CMS_REVALIDATE_SECRET` or any admin route to the browser.

**Preview.** Previewing an unpublished draft is an authenticated admin read, so it uses `fetchPreview` (no cache, cookie forwarded) and is never added to `cached.ts`. The public API itself never returns drafts.

---

## 10. Caching, on-demand revalidation and rate limits

### 10.1 Cache windows

| Read | Function | Time window | Tags |
|------|----------|-------------|------|
| Blog list, blog detail, related blogs | `getBlogs`, `getBlog`, `getRelatedBlogs` | 60 s | `blogs`, `blog:<slug>` |
| Blog categories | `getBlogCategories` | 300 s | `blogs` |
| Project list, detail, related | `getProjects`, `getProject`, `getRelatedProjects` | 60 s | `projects`, `project:<slug>` |
| Project categories and filters | `getProjectCategories` | 300 s | `projects` |
| Services | `getServices` | 300 s | `services` |
| Site settings | `getSettings` | 300 s | `settings` |
| Admin API, authenticated previews, drafts, private media | never cached | — | — |

`cacheLife({ revalidate, expire: 3600 })` sets the time window. Next serves the cached value until the window ends, then refreshes it in the background. Results that are `null` (404) are cached too, so an unknown slug does not reach the API on every visit.

Errors are never cached. A 5xx or a network failure throws, and Next does not store a thrown result, so an outage cannot stick.

### 10.2 On-demand revalidation (implemented)

After a successful CMS write, the backend asks the public site to refresh only the affected tags.

```
Admin save ──► Express commits the write ──► scheduleRevalidation(tags)   (after commit, fire-and-forget)
                                                  │
                                                  ▼  POST FRONTEND_REVALIDATE_URL
                                                  │  header x-revalidate-secret
                                                  │  body {"tags": [...]}
                                                  ▼
                       Next  /cms-revalidate ──► checks secret ──► revalidateTag(tag, { expire: 0 })
```

Which writes send which tags (from the backend services):

| CMS action | Tags sent |
|------------|-----------|
| Blog create | `blogs`, `blog:<slug>` |
| Blog update (including slug change and unpublish) | `blogs`, `blog:<old slug>`, `blog:<new slug>` |
| Blog delete, blog bulk action | `blogs`, `blog:<slug>` for each item |
| Portfolio create, update, delete, bulk action | `projects`, `project:<slug>` (plus `services` when services change) |
| Portfolio reorder | `projects` |
| Blog category, tag change | `blogs` |
| Portfolio category change | `projects` |
| Service change | `projects`, `services` |
| Settings change | `settings` |
| Alt text change on a media file | `blogs`, `projects`, `settings` |

Rules the backend follows (`backend/src/services/revalidation.service.ts`):

- It sends only after the database commit. A rolled-back write sends nothing.
- It sends only tags that match the tag pattern. Nothing else is accepted.
- It never throws into the save. A failed or slow call (5-second timeout) is logged as a warning without the secret, and the save still succeeds.
- The time window in section 10.1 is the fallback, so a lost call means the page is stale for at most one window (60 to 300 seconds).
- If `FRONTEND_REVALIDATE_URL` and `REVALIDATE_SECRET` are not both set, nothing is sent and the site relies on time windows only.

The public site's route (`src/app/cms-revalidate/route.ts`, implemented in this repo):

- Returns **503** when `CMS_REVALIDATE_SECRET` is missing or shorter than 32 characters.
- Returns **401** when `x-revalidate-secret` is missing or wrong. The comparison is constant-time.
- Returns **422** when `tags` is missing, empty, longer than 50, or contains a tag outside the pattern.
- Returns **200** `{ "success": true, "revalidated": [...] }` and calls `revalidateTag(tag, { expire: 0 })` for each tag. `expire: 0` makes the next request wait for fresh data, so a published change is visible immediately rather than after a stale window. (Next 16.5.1 documents this form and deprecates the single-argument `revalidateTag(tag)`.)
- Never logs or echoes the secret.

### 10.3 Configuration

Generate one secret and set it on both servers:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

| Where | Variable | Value |
|-------|----------|-------|
| API (`backend/.env`) | `FRONTEND_REVALIDATE_URL` | Public site URL, for example `https://www.example.com/cms-revalidate`. Set together with `REVALIDATE_SECRET`, or leave both unset. |
| API | `REVALIDATE_SECRET` | The generated secret (at least 32 characters). |
| Public site (server env) | `CMS_REVALIDATE_SECRET` | The same secret. Server-only. Do not prefix with `NEXT_PUBLIC_`. |
| Public site | `BACKEND_URL` | Base URL of the API, for example `http://127.0.0.1:5000` on the same server. Server-only. |

The API refuses to start when only one of `FRONTEND_REVALIDATE_URL` and `REVALIDATE_SECRET` is set. This prevents a half-configured deployment that silently skips invalidation.

### 10.4 Rate-limit architecture

Three separate limits, all per client IP, all sent as draft-7 `RateLimit` headers:

| Limiter | Routes | Default | Env variable |
|---------|--------|---------|--------------|
| Login | `POST /api/auth/login` | 10 attempts per 15 minutes (counts successes and failures) | `LOGIN_RATE_LIMIT_MAX` |
| Public read | `GET /api/blogs*`, `/api/projects*`, `/api/services*`, `/api/settings*` | 3000 per minute | `PUBLIC_API_RATE_LIMIT_PER_MINUTE` |
| Admin and other API | everything else, including every write, auth and admin route | 600 per minute | `ADMIN_API_RATE_LIMIT_PER_MINUTE` |

Rules:

- No limiter can be turned off. Values below 10 per minute are rejected at startup.
- Login keeps its own strict limit. Public reads and admin requests do not reset it, and a public-read limit never blocks login.
- A public read counts only against the public budget, so a traffic spike on the site cannot lock editors out of the admin, and an admin burst cannot block visitors.
- Limited responses are **429** `{ "success": false, "message": "Too many requests. Please slow down." }` (login: "Too many login attempts. Please try again later.").

**Next.js and shared IP addresses.** Server-side fetches from the public site come from the Next.js server, so every visitor's cache miss counts against one IP. The 3000-per-minute public default is set for that. Caching (section 10.1) keeps the miss rate far below it. Raise `PUBLIC_API_RATE_LIMIT_PER_MINUTE` only after checking the miss rate, not as a first response to 429s.

**Trusted proxies.** `TRUST_PROXY` defaults to `0`, meaning the API is reached directly and `X-Forwarded-For` is ignored. Set it to the number of reverse proxies in front of the API (1 for a single nginx or load balancer). With a wrong value, a client can forge `X-Forwarded-For` to rotate its apparent IP and bypass the limits, or all visitors can share one IP and hit the limit together. Only set it when a trusted proxy overwrites that header.

The tests that cover these rules are `backend/tests/integration/rate-limit.test.ts` (login strictness, forged `X-Forwarded-For`, separate budgets) and `backend/tests/integration/revalidation.test.ts` (tags, secret, failure tolerance), and `e2e/tests/revalidation.spec.ts` (the public route's 401, 422 and 200 responses).

### 10.5 Never cached

- Admin API responses and anything behind a session cookie.
- Authenticated previews (section 9).
- Drafts, scheduled (future-dated) posts and unpublished projects. The public API omits them, and the cached functions never request them.
- Private media. Uploads are served by the API only when the file is used by published content or set as a site default; other files return 404 and are never cached. Public uploads carry `Cache-Control: public, max-age=86400` from the API. Private files do not.
- Static export (`output: "export"`) is not used. It would need a full rebuild for every CMS change.

---

## 11. Loading, empty and error states

| State | How to handle it |
|---|---|
| Loading | `loading.tsx` per route segment with skeletons. Keep the page heading visible. |
| Empty list | Show a message such as "No articles yet" and the active filters. Do not show a broken layout. `pagination.total === 0` means empty. |
| Not found | Call `notFound()` on a 404 from `cms()` (section 9). |
| Error | Throw and let `error.tsx` show a retry button. Log the status, not the response body. |
| Invalid filter (422) | Ignore the filter and redirect to the clean URL. Do not show the validation message to visitors. |

---

## 12. Filters, search, sorting and pagination

- Use URL search parameters as the state (`/blog?page=2&category=studio-notes&q=light`). Server components read `searchParams` and pass them to `cms()`.
- Blog sort: `sort=published_at|title`, `order=asc|desc`. Default `published_at desc`.
- Portfolio sort: `sort=display_order|published_at|title`, `order=asc|desc`. Default `display_order asc`.
- Pagination: `page` and `limit` (max 100). Use `pagination.totalPages` to render page links.
- Category, tag, service and country filters use the **slug** (or text for `country`). Read the valid values from `/categories`, `/services` and `/filters`.

*Filter combinations are covered by the admin integration tests (blog list). Public combinations are not yet verified by a page.*

---

## 13. Layout isolation: public site and admin

Status: implemented in the public foundation phase. Details in [PUBLIC-DESIGN-SYSTEM.md](PUBLIC-DESIGN-SYSTEM.md).

- `frontend/src/app/(admin)/layout.tsx` is the admin root layout. It loads `globals.css` (Tailwind, Preflight, shadcn tokens) and the Geist fonts. Only admin routes use it.
- `frontend/src/app/(website)/layout.tsx` is the public root layout. It has its own `<html>` and `<body>`, loads Poppins and Inter, and imports only `src/styles/website/website.css`. No Tailwind or shadcn CSS reaches public pages.
- Public styles are custom CSS and CSS Modules, scoped to `.website-root` with `--bgx-` tokens. The public site uses no Tailwind utilities.
- The admin's `--muted-foreground` token (darkened for contrast in `globals.css`) affects only admin pages. The public site defines its own colours.

## 14. Checklist before the first public page

- [ ] Public pages fetch on the server with `BACKEND_URL`, never with admin credentials.
- [ ] Draft and future posts are hidden (check with a draft slug and a future `publishedAt`).
- [ ] A saved image appears on the public page (`/uploads/…` returns 200 when used, 404 when not).
- [ ] Rich text renders the sanitized HTML only.
- [ ] Metadata uses `seo` with fallbacks; canonical set where provided.
- [ ] Caching choice made (section 10) and tested by saving a change in the admin.
- [ ] Empty, loading, error and 404 states exist for blog, portfolio and their detail pages.
- [x] Public layout is in its own route group, and the admin CSS does not change public text colours.

## Static page SEO (added with the SEO module)

- Metadata: each page has a sibling `seo.ts` exporting `pageSeo` (stable key, name, default title and description). `generateMetadata()` in `page.tsx` returns `getPageMetadata(pageSeo.key)`. Route files cannot export `pageSeo` themselves, so keep it in `seo.ts`. See [STATIC-PAGE-SEO.md](STATIC-PAGE-SEO.md), section 11.
- Page list: generated from the routes by `frontend/scripts/sync-public-pages.mjs` into `src/generated/public-pages.json`. It runs before `npm run dev`; `npm run build` runs its `--check` mode and fails on a stale manifest or an active page without SEO integration. Run `npm run seo:sync-pages` after adding a route, and commit the manifest.
- Environment (frontend, server only): `SITE_URL` (canonical origin, https in production) and `SEO_INDEXING_ENABLED=true` on the live site only. `BACKEND_URL` is unchanged.
- Cache tags added: `seo` and `seo:<pageKey>`. `TAG_PATTERN` in `src/lib/cms/tags.ts` matches the backend.
- Routes added: `src/app/robots.ts`, `src/app/sitemap.ts`.

