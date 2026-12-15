# Architecture

Written for: developers who will maintain the API or the admin.

## Layers

```
frontend (Next.js 16, App Router)
  public site  ──► same-origin /api/* and /uploads/*  (next.config.ts rewrites)
  admin /admin ──►   ▼
backend (Express 5, TypeScript, CommonJS)
  app.ts        helmet, cors, cookie-parser, rate limit, origin guard, static uploads, /api router
  routes/       URL → middleware chain → controller
  middleware/   auth (JWT + session row), CSRF, permissions, validation, uploads, errors
  validators/   zod schemas for every body, query and params object
  controllers/  thin: read validated input, call a service, send the envelope
  services/     SQL and business rules (blogs, projects, media, taxonomy, users, settings, auth, activity, dashboard)
  config/       env (zod-validated), database pool, permissions matrix
  utils/        slugs, sanitising, reading time, publish-time truncation, pagination, logger
database (MySQL)
  database/schema.sql (base tables) + database/migrations/*.sql (applied once, recorded)
```

The frontend never calls the API cross-origin. `next.config.ts` rewrites `/api/:path*` and `/uploads/:path*` to `BACKEND_URL`. That keeps the cookie same-site and avoids CORS in the browser.

## Request pipeline (admin write)

1. `apiRateLimiter` (600 requests/minute per client).
2. `originGuard`: an unsafe method (POST, PATCH, PUT, DELETE) whose `Origin` is not `FRONTEND_URL`, or whose `Sec-Fetch-Site` is `cross-site`, gets 403.
3. `requireAuth`: verifies the JWT (HS256), then loads the session row and the user. The session must be unrevoked and unexpired. The user must be active.
4. `requireCsrf`: compares `X-CSRF-Token` with the session's token using a timing-safe comparison.
5. `requirePermission(...)`: checks the role's permission from `config/permissions.ts`.
6. `validate(schema, part)`: zod parse. Failures return 422 with per-field errors.
7. Controller → service → SQL. Mutations write an `activity_logs` row.

## Authentication

- `POST /api/auth/login` checks the bcrypt hash (12 rounds). A dummy hash is compared when the email is unknown, so timing does not reveal accounts. Failures return the same message and are logged as `auth.login_failed` without the email.
- A successful login creates a `user_sessions` row with a random UUID, a 64-character CSRF token and `expires_at` equal to the JWT expiry. The JWT carries the user id as `sub` and the session id as `sid`. It is set as the `bgx_session` cookie (HTTP-only, `SameSite=Strict`, `Secure` in production, path `/`).
- Logout revokes the current session. Changing your password revokes your other sessions. Deactivating a user or resetting their password revokes all of their sessions.
- The login rate limiter defaults to 10 attempts per 15 minutes per client (`LOGIN_RATE_LIMIT_MAX`).

## Roles

| Permission | Admin | Editor |
| --- | :-: | :-: |
| content:read | yes | yes |
| content:write | yes | yes |
| content:publish | yes | yes |
| content:delete | yes | |
| media:upload | yes | yes |
| media:delete | yes | |
| taxonomy:write | yes | yes |
| taxonomy:delete | yes | |
| services:manage | yes | |
| users:manage | yes | |
| settings:manage | yes | |
| activity:read | yes | |

Publishing (setting status to `published`) requires `content:publish`. Bulk actions check the permission of the action they perform. The last active admin cannot be demoted or deactivated (409). Editors may only set the author of a post to themselves.

## Publishing rules

- Public endpoints return only rows with `status = 'published'`, `published_at IS NOT NULL` and `published_at <= UTC_TIMESTAMP()`. Scheduled posts appear automatically when their time arrives.
- Publish timestamps are truncated to whole seconds before storage. MySQL `DATETIME` rounds fractions up, so a post published at `12:00:00.600` would otherwise be stored as `12:00:01` and stay hidden until that second passed. This was found in testing and is handled in `utils/time.ts`.
- Slugs are set when a record is created and do not change when the title changes. Duplicates get `-2`, `-3`, and so on. Changing a slug to one in use returns 409.
- Updates use optimistic concurrency with a `version` counter (migration 002), not timestamps. `updated_at` is stored to the second, so two saves in the same second could not be told apart. The admin sends `expectedVersion` (the `version` it loaded). The save is one conditional `UPDATE … WHERE version = ?`. If the row changed since, the server returns 409 and nothing is written. Tag, relation and bulk changes bump the version too.
- `PATCH` only changes the fields sent. Omitted fields keep their stored values.
- Project display order is changed with `PATCH /api/admin/projects/order`, which rewrites the order in one transaction under row locks. The admin list offers up and down buttons for this when it is sorted by display order and not filtered. A move swaps two rows on the current page, so a large catalogue is reordered page by page.

## Rich text

Editor HTML is sanitised on save with an allowlist (`utils/sanitize.ts`): headings 2–6, paragraphs, lists, blockquotes, code, links (`http`, `https`, `mailto`, `tel` only, with `rel="noopener noreferrer"`), images (no `data:` URLs), tables, and `text-align` as the only permitted style. Scripts, event handlers and other styles are removed. The public site receives this same HTML.

## Media pipeline

1. The upload is held in memory (multer). Its type is decided from the first bytes (`detectFormat`), not the filename or MIME header. SVG, HTML and unknown files are refused with 415. The size limit is checked per category and returns 413.
2. Images are processed with Sharp: auto-rotated, resized down to `MAX_IMAGE_WIDTH` without enlarging, and written as WebP at `IMAGE_QUALITY`. A 480 px WebP thumbnail is also written. The original is kept privately.
3. Files are written with the `wx` flag (never overwrite). The UUID file names mean existing files are not reachable by guessing. If any write or the database insert fails, the files already written are removed.
4. Storage folders under `UPLOAD_DIR`: `blogs/`, `portfolio/`, `thumbnails/` (images), `originals/` (private copies), `documents/` and `videos/`. Only the API serves files, and only through the `/uploads` route, which checks each request.
   - An image in `blogs/`, `portfolio/` or `thumbnails/` is served publicly only if a published blog, a published project, a project gallery or a site default setting uses it. Otherwise visitors get 404.
   - A signed-in admin session always gets the file, with `Cache-Control: private, no-cache`.
   - Public responses use `Cache-Control: public, max-age=86400`.
   - `originals/`, `documents/` and `videos/` are never served from `/uploads`. They are only available through `GET /api/admin/media/:id/file?variant=default|original` with an authenticated session.
   - Path traversal, dotfiles and unknown paths return 404.
5. Deleting media that is referenced by a blog, project, gallery or setting returns 409. Storage usage is the sum of processed and original sizes.

## Frontend structure

- `src/proxy.ts`: redirects signed-out visits to `/admin/*` to `/admin/login?next=…`, and sends signed-in visits to `/admin/login` back to `/admin`. It checks only the presence of the cookie. The API enforces the real check.
- `src/lib/api/client.ts`: one fetch wrapper. It adds `X-CSRF-Token` to non-GET requests, sends `cache: no-store`, and turns error envelopes into `ApiError`.
- `src/lib/api/hooks.ts`: TanStack Query hooks, one group per resource. Lists keep the previous page visible while the next loads. Mutations invalidate the affected lists and the dashboard.
- `src/components/admin/`: the pages and forms. The rich-text editor (Tiptap) and the upload zone are client-only.
- A 401 from any request clears the in-memory CSRF token and fires a session-expired event. The admin shell clears the query cache and sends the user to `/admin/login?reason=expired`, without a full page reload.
- `src/components/admin/permission-gate.tsx` hides whole pages from roles without the permission. Individual buttons (publish, delete, upload, taxonomy edits) read the same permissions from `/api/auth/me`. These checks only shape the UI. The API enforces every one of them.
