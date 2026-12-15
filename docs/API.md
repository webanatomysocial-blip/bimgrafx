# API reference

Base path: `/api`. Every response uses one envelope.

```json
{ "success": true, "message": "…", "data": { … }, "pagination": { "page": 1, "limit": 20, "total": 41, "totalPages": 3 } }
```

`pagination` appears only on list endpoints. Errors use:

```json
{ "success": false, "message": "Human-readable reason", "errors": [ { "field": "title", "message": "…" } ] }
```

`errors` is present for validation failures (422). Status codes in use: 400 bad request, 401 not signed in or session expired, 403 forbidden (role, CSRF or origin), 404 not found, 409 conflict (stale save, slug in use, referenced item, last admin), 413 file too large, 415 unsupported file type, 422 validation, 429 rate limited, 500 generic server error (details are logged, not returned).

Media URLs in responses are same-origin paths such as `/uploads/blogs/….webp`. The frontend reaches them through its `/uploads` rewrite.

## Public (no sign-in)

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/health` | Liveness check |
| GET | `/api/settings` | Site name, contact, social links, default SEO, default image URLs, page sizes |
| GET | `/api/blogs` | Published posts. Query: `page`, `limit` (1–100), `q`, `category` (slug), `tag` (slug), `featured` (`true`/`false`), `sort` (`published_at`, `title`), `order` |
| GET | `/api/blogs/categories` | Blog categories with published-post counts |
| GET | `/api/blogs/:slug` | One published post with SEO fields. 404 if not published or scheduled for later |
| GET | `/api/blogs/:slug/related` | Up to `limit` (1–10, default 3) related posts (same category or tag) |
| GET | `/api/projects` | Published projects. Query: `page`, `limit`, `q`, `category`, `country`, `year`, `service` (slug), `featured` (`true`/`false`), `sort`, `order` |
| GET | `/api/projects/categories` | Portfolio categories with counts |
| GET | `/api/projects/filters` | Distinct countries and years for filter controls |
| GET | `/api/projects/:slug` | One published project with gallery and services |
| GET | `/api/projects/:slug/related` | Related projects (same category, or shared service), ordered by display order |
| GET | `/api/services` | Services in display order |

Public project lists are ordered by `displayOrder`, lowest first.

Public responses never include drafts, archived items, scheduled items, internal notes or user data beyond the author's display name.

## Auth

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/api/auth/login` | Body `{ email, password }`. Sets `bgx_session`. Returns `{ user, permissions, csrfToken, expiresAt }`. Rate limited (login limiter, `LOGIN_RATE_LIMIT_MAX` per 15 minutes) |
| POST | `/api/auth/logout` | Revokes the current session. Needs CSRF |
| GET | `/api/auth/me` | Current user, permissions, and a fresh `csrfToken` |
| PATCH | `/api/auth/profile` | `{ name?, email? }`. Email must be unique (409) |
| PATCH | `/api/auth/password` | `{ currentPassword, newPassword }`. Revokes your other sessions |

## Admin

All `/api/admin/*` routes require a session cookie and the `X-CSRF-Token` header on non-GET requests, and the request must come from `FRONTEND_URL`.

### Dashboard and activity

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/api/admin/dashboard/stats` | content:read. Live counts, storage bytes, recent content and activity |
| GET | `/api/admin/activity` | activity:read. Query: `page`, `limit`, `action` (prefix, e.g. `blog.`), `entityType` |

### Authors

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/api/admin/authors` | content:write. Active users as `{ id, name }` only. Used by the author picker. No email or role |

### Blogs

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/api/admin/blogs` | content:read. Query: `page`, `limit`, `q`, `status` (`all`, `draft`, `published`, `archived`), `categoryId`, `sort` (`updated_at`, `published_at`, `created_at`, `title`), `order` |
| POST | `/api/admin/blogs` | content:write (+ content:publish when status is `published`) |
| GET | `/api/admin/blogs/:id` | content:read. Full record including content and SEO |
| PATCH | `/api/admin/blogs/:id` | content:write. Send `expectedVersion` (the `version` you loaded) to refuse stale saves with 409 |
| DELETE | `/api/admin/blogs/:id` | content:delete |
| POST | `/api/admin/blogs/:id/duplicate` | content:write. Creates a draft copy with tags |
| POST | `/api/admin/blogs/bulk` | `{ ids: [1..100], action, confirmUnpublish? }` where action is `publish`, `unpublish`, `archive`, `feature`, `unfeature` or `delete`. `unpublish` and `archive` return 422 (field `confirmUnpublish`) unless `confirmUnpublish: true` is sent. Permission depends on the action; `archive` needs `content:publish` |

Blog body fields: `title`, `slug`, `excerpt`, `content`, `status`, `categoryId`, `tagIds`, `featuredImageId`, `socialImageId`, `authorId`, `isFeatured`, `publishedAt`, `seoTitle`, `seoDescription`, `canonicalUrl`, `ogTitle`, `ogDescription`, `expectedVersion`.

- `authorId`: admins may set any active user. Editors may set only themselves (403 otherwise). On create, omitting it makes the signed-in user the author.
- **Unpublishing.** A PATCH that changes a published item to any other status returns 422 (field `status`) unless the body includes `confirmUnpublish: true`. A normal update never unpublishes. A PATCH without a status change keeps the item's status.
- **Rate limits.** Public reads (`GET /api/blogs*`, `/api/projects*`, `/api/services*`, `/api/settings*`) have their own budget (`PUBLIC_API_RATE_LIMIT_PER_MINUTE`). All other API routes share `ADMIN_API_RATE_LIMIT_PER_MINUTE`. Exceeding a limit returns 429 with draft-7 `RateLimit` headers.
- **Dashboard storage.** `GET /api/admin/dashboard/stats` returns `totals.storageBytes` (sum of media sizes recorded in the database) and `totals.diskBytes` / `totals.diskFiles` (everything in the upload folder, including thumbnails and files with no database row). These are different measures; the admin shows both, labelled.
- **Revalidation.** After a successful write the API may send a revalidation request to the public site (`FRONTEND_REVALIDATE_URL`). This is internal and not a client endpoint. Details in `docs/FRONTEND-INTEGRATION.md` section 10.
- `version` is returned on every blog and project. It starts at 1 and goes up on each save, tag or relation change, and bulk action. A PATCH with an `expectedVersion` that no longer matches returns 409 and writes nothing.

### Projects (portfolio)

Same shape as blogs at `/api/admin/projects` (`GET`, `POST`, `GET /:id`, `PATCH /:id`, `DELETE /:id`, `POST /:id/duplicate`, `POST /bulk`). Extra body fields: `description`, `clientName`, `location`, `country`, `projectYear` (1900–2100), `projectArea`, `coverImageId`, `serviceIds`, `gallery` (`[{ mediaId, caption }]`, max 200, order is the array order), `displayOrder` (integer), `expectedVersion`. List filters add `serviceId`, `country`, `year`, `featured`.

| Method | Path | Permission |
| --- | --- | --- |
| PATCH | `/api/admin/projects/order` | content:write. Body `{ ids: [1..100] }` lists the projects in their new order. Ids must be unique and must exist (422, 404). Their `displayOrder` values are rewritten in one transaction, starting from the lowest current value, and the response includes `affected` |

### Media

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/api/admin/media` | content:read. Query: `page`, `limit`, `q`, `type` (`all`, `image`, `document`, `video`), `sort` (`created_at`, `file_size`, `original_name`), `order` |
| POST | `/api/admin/media/upload?purpose=blog\|portfolio\|document\|video` | media:upload. Multipart field `files`, up to 20 files per request. Returns an array |
| GET | `/api/admin/media/:id` | content:read. Includes `references` counts |
| GET | `/api/admin/media/:id/file?variant=default\|original` | content:read. Streams private files |
| PATCH | `/api/admin/media/:id` | media:upload. `{ altText?, originalName? }` |
| DELETE | `/api/admin/media/:id` | media:delete. 409 while referenced |

Purpose limits: `blog` and `portfolio` accept JPEG, PNG, WebP and GIF. `document` accepts PDF. `video` accepts MP4 and WebM. Size limits come from `MAX_*_SIZE_MB`.

Media responses: `url` and `thumbnailUrl` are set for images only, as `/uploads/...` paths. Documents and videos have `url: null`. Public visibility of an image is described in [ARCHITECTURE.md](ARCHITECTURE.md#media-pipeline).

### Categories, tags and services

Each resource exposes the same five routes:

| Resource | Base path | Write permission | Delete permission |
| --- | --- | --- | --- |
| Blog categories | `/api/admin/blog-categories` | taxonomy:write | taxonomy:delete |
| Portfolio categories | `/api/admin/project-categories` | taxonomy:write | taxonomy:delete |
| Tags | `/api/admin/tags` | taxonomy:write | taxonomy:delete |
| Services | `/api/admin/services` | services:manage | services:manage |

`GET` (list, `q`, `page`, `limit`, returns `usageCount`), `POST` (`{ name, slug?, displayOrder? }`), `PATCH /:id`, `DELETE /:id?reassignTo=<id>`. Deleting an item that is in use returns 409 unless `reassignTo` names another item of the same kind, in which case its content is moved first. Services also return `displayOrder`.

### Users and settings

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/api/admin/users` | users:manage. Query: `q`, `role`, `active`, `page`, `limit` |
| POST | `/api/admin/users` | users:manage. `{ name, email, role, password }` (password ≥ 12 characters) |
| PATCH | `/api/admin/users/:id` | users:manage. Deactivating or changing the password revokes that user's sessions. Demoting or deactivating the last active admin returns 409 |
| GET | `/api/admin/settings` | settings:manage |
| PATCH | `/api/admin/settings` | settings:manage. Partial update. `blogPageSize` and `portfolioPageSize` are 3–50. `socialLinks` holds up to 10 `{ label, url }` with http(s) URLs |
