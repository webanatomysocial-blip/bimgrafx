# Deployment

Written for: whoever sets up or updates the live site (cPanel / WHM hosting with the Node.js application manager, or any Node 22 host).

This guide has not been run on a live cPanel account yet. Treat it as the checklist to follow, and verify each step.

## What runs where

| Part | Runs as | Notes |
| --- | --- | --- |
| API | `node dist/server.js` (Node.js app) | Port from `PORT`. Behind the host's reverse proxy |
| Frontend | `next start` (Node.js app) | Needs Node: it serves `/admin` via `proxy.ts` and rewrites `/api` and `/uploads` to the API |
| Database | MySQL / MariaDB on the host | Dedicated user, privileges on one database |
| Uploads | A folder outside the public site folder | Set by `UPLOAD_DIR`. Public subfolders are served by the API |

## Build

On the build machine (same Node major as the server, 22):

```bash
npm install
npm --prefix backend ci
npm --prefix frontend ci
BACKEND_URL=https://api.example.com npm run build   # BACKEND_URL is read at build time, and the API must be running (see Deployment order)
```

Then upload `backend/dist`, `backend/package.json`, the `database/` folder (the migration runner reads it), `frontend/.next`, `frontend/public` and `frontend/package.json`, plus production dependencies for both apps. Install dependencies on the server itself (`npm --prefix backend ci --omit=dev`) so Sharp gets the right native binary.

**Sharp** ships prebuilt binaries for common platforms. If the host lacks a matching build, `npm ci` fails. Use a Node version the host supports, and install on the host rather than copying `node_modules` from a laptop.

## Environment

Set these in the Node.js application settings (or in `backend/.env` kept outside the web root). Do not commit them.

| Variable | Production value |
| --- | --- |
| `NODE_ENV` | `production` (enables `Secure` cookies) |
| `PORT` | The port the host assigns |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Production database |
| `DB_SOCKET_PATH` (or `DB_SSL_CA_PATH` with TCP) | Recommended: the database socket on the same host. See the Connecting section of `docs/DATABASE.md` |
| `JWT_SECRET` | 32+ random characters, different from every other environment |
| `JWT_EXPIRES_IN` | `1d` (or shorter) |
| `FRONTEND_URL` | Exact admin origin, for example `https://www.example.com`. Used for CORS and the CSRF origin check |
| `TRUST_PROXY` | `0` (default) when the API is reached directly. Set to the number of reverse proxies in front of it (`1` behind one proxy that overwrites `X-Forwarded-For`). A wrong value lets clients spoof their IP or makes all visitors share one limit. |
| `UPLOAD_DIR` | Absolute path outside the public web root |
| `LOGIN_RATE_LIMIT_MAX` | `10` (default). Login attempts per 15 minutes per IP. Always enforced. |
| `PUBLIC_API_RATE_LIMIT_PER_MINUTE` | `3000` (default, minimum 10). Public read API per IP per minute. Next.js server fetches share the site server's IP, so keep this above the cache-miss rate. |
| `ADMIN_API_RATE_LIMIT_PER_MINUTE` | `600` (default, minimum 10). Admin, auth and write API per IP per minute. |
| `FRONTEND_REVALIDATE_URL` | Public site revalidation URL, for example `https://www.example.com/cms-revalidate`. Set together with `REVALIDATE_SECRET`, or leave both unset. |
| `REVALIDATE_SECRET` | At least 32 random characters, identical to the public site's `CMS_REVALIDATE_SECRET`. See `docs/FRONTEND-INTEGRATION.md` section 10. |

Frontend: `BACKEND_URL` at build time, pointing at the API's public origin. If it is not set, the build uses `http://localhost:5000`, which would send every request to the wrong place on a live site. Always set it when you build.

`FRONTEND_URL` must match the origin browsers use. A mismatch makes every admin write fail with 403.

Media URLs are same-origin paths (`/uploads/...`). No media URL variable is needed. An old `MEDIA_BASE_URL` entry in an existing `.env` is ignored.

Set `LOGIN_RATE_LIMIT_MAX` only if you need a different limit. The E2E suite raises it on its own test server, and production keeps the default.

## Deployment order (WHM / cPanel)

The frontend build reads the API while it runs. It prerenders the public pages with their SEO metadata, site settings and the sitemap, so the API must be running and reachable from the machine that runs `next build`. If it is not, the build stops with `CMS API unreachable during the production build`. A build never stores fallback values as static pages. See [FRONTEND-INTEGRATION.md](FRONTEND-INTEGRATION.md) and the outage section in [STATIC-PAGE-SEO.md](STATIC-PAGE-SEO.md).

Follow this order for a first deployment and for every release that changes the frontend:

1. **Back up first.** Take a database dump and a copy of `UPLOAD_DIR`. Keep the current `frontend/.next` folder until the new build succeeds.
2. **Database.** Run pending migrations (`npm --prefix backend run migrate`, or the dry run first). Do this before the API starts, so the API never runs against an older schema.
3. **API.** Upload `backend/dist`, `backend/package.json` and `database/`. Install production dependencies on the host (`npm --prefix backend ci --omit=dev`). Set `NODE_ENV=production`, `PORT` and the other variables. Start the API from the application manager. Check `https://api.example.com/api/health` returns `200`, and that `https://api.example.com/api/seo/pages` returns JSON.
4. **Frontend build.** Run the build on a machine that can reach the API at its public HTTPS address, after step 3:

   ```bash
   BACKEND_URL=https://api.example.com npm --prefix frontend run build
   ```

   The `prebuild` step also checks the page manifest (`seo:check-pages`). If the build fails, stop here. Do not upload anything, and keep the previous `.next` folder.
5. **Upload the frontend.** Upload `frontend/.next`, `frontend/public` and `frontend/package.json`, and install production dependencies on the host.
6. **Frontend start.** Restart the frontend application (`next start -p <PORT>`). Only restart it after the API is healthy.
7. **Smoke check.** Check these return `200`: `/`, `/about`, `/contact`, `/sitemap.xml`, `/robots.txt` and `/admin/login`. Check the homepage `<title>` matches the saved SEO title. Sign in once over HTTPS.

Rollback: restart the previous `frontend/.next` folder and the previous API build. The database migrations are not reversed automatically (see the migration notes in [DATABASE.md](DATABASE.md)).

Things to check on the live host before launch, not yet verified:

- A cached page that revalidates while the API is down. The request renders with fallback values, so confirm the result on the host.
- Whether the sitemap updates after an SEO change in admin without a rebuild. Check it on the host, and rebuild if it is stale.
- Code, manifest and route changes always need a rebuild. CMS content and SEO values do not, once the API serves them.

## Steps for a first deployment

1. Create the database and user (see [DATABASE.md](DATABASE.md)).
2. Upload the build, install production dependencies on the server.
3. Set the environment variables above.
4. On an empty database, run `database/schema.sql` first. Then run `npm run db:migrate -- --dry-run`, and `npm run db:migrate -- --target=<DB_NAME>` to apply. The `--target` must match `DB_NAME` exactly; the runner refuses to change a database without it (see `docs/DATABASE.md`).
5. Create the admin: `npm --prefix backend run create-admin`. Then remove `ADMIN_PASSWORD` from the environment.
6. Start the API and the frontend. Check `https://api.example.com/api/health` returns `200`.
7. Sign in at `https://www.example.com/admin/login`, create a post, publish it, and check the public API serves it.

## Updating

Follow the [Deployment order (WHM / cPanel)](#deployment-order-whm--cpanel): backup, migrations, API, frontend build against the running API, frontend upload, frontend start, smoke check. Do not restart the frontend before the API is healthy.

## Backups

- Database: nightly `mysqldump --single-transaction` (see [DATABASE.md](DATABASE.md)). On MySQL 9.6 this needs a backup user with `RELOAD` or `FLUSH_TABLES`. The application user does not have it, and the dump fails without it.
- Uploads: nightly copy of `UPLOAD_DIR`. Keep it out of the public web root, including the private `originals/`, `documents/` and `videos/` folders.
- Keep backups off the server. Test a restore before you need one.

## Security checklist

- HTTPS only. The session cookie is `Secure` in production.
- `.env` files are not in the web root and not in git.
- The `uploads` folder is not browsable. Only the API serves files from it.
- The admin is at `/admin` and `robots` is set to no-index for admin pages.
- To sign everyone out, revoke all rows in `user_sessions` (set `revoked_at`). Changing `JWT_SECRET` also invalidates every token, but the sessions table is the authority, so revoke there too.

## Verified and not verified

Status as of the last full run. "Verified" means it was run on the development machine. Nothing has been run on the live WHM/cPanel host.

| Item | Status |
| --- | --- |
| API compiles to `backend/dist` and starts with `node dist/server.js` | Verified locally |
| Frontend production build (`next build`) and `next start` | Verified locally |
| Full E2E suite against the production build at desktop, tablet and mobile widths (37 passed, 1 skipped by design, including the accessibility scan) | Verified locally on 2026-12-15 |
| Production smoke run of `node dist/server.js` and `next start` on 5000 and 3000 (health, public API, 401 for protected API, 404 for originals, login redirect) | Verified locally, then stopped |
| Automated accessibility scan (axe, WCAG 2.1 A and AA) of the 13 admin pages and the open unsaved-changes dialog: no serious or critical issues | Verified locally. Other dialogs and moderate issues are not scanned |
| CMS-triggered cache invalidation: tags and secret sent after writes, failure never fails a save, public route accepts or rejects correctly | Verified locally (integration and E2E). Not verified against a live public site or a CDN |
| Public read and admin rate limits, login limit, trusted-proxy behaviour | Verified locally with small test limits (integration). The production defaults are not exercised by the suite |
| Expired session sent to sign-in with a message (browser) | Verified locally (E2E) |
| Main database: read-only check of migrations 001 and 002, the `version` columns, media indexes and table integrity | Verified locally on the development database (no changes made) |
| Main database backup stored outside the repository and restored into `bimgrafx_test` (15 tables, row counts match) | Verified locally. Scheduling on the host is not verified |
| Migrations on an empty database (`schema.sql`, then the runner) | Verified against the test database |
| Node 22 on the host | Not verified |
| MariaDB, which cPanel often provides | Not verified. Test it before relying on it |
| Reverse proxy, HTTPS and `Secure` cookies through WHM's Apache/Nginx proxy | Not verified. Set `TRUST_PROXY` and test a login over HTTPS |
| Sharp's native binary on the host | Not verified. Install on the host itself |
| `UPLOAD_DIR` permissions for the Node user | Not verified |
| Backups and a test restore | Restore verified locally into the test database. The WHM schedule and off-server copies are not verified |
| Nightly `mysqldump` and upload copy scheduled in WHM | Not verified |

## Host checklist (WHM / cPanel Node.js application)

- Run the API and the frontend as two Node.js applications with their own ports. Both must listen on the port the host assigns (`PORT` for the API; `next start -p` for the frontend).
- Give the API a public HTTPS hostname, for example `api.example.com`. Set `BACKEND_URL` to it before building the frontend.
- Make `UPLOAD_DIR` an absolute path outside the public web root. The Node user needs read and write access to it, and nothing else on the host should be able to list it.
- Install dependencies on the host (`npm --prefix backend ci --omit=dev`) so Sharp gets the right binary. If the install fails, the host's Node version or glibc is the usual cause.
- Stop and start the applications from the application manager. Both shut down gracefully on SIGTERM: they stop accepting requests, let running requests finish, and close the database pool. Allow a few seconds before a hard kill.
- Check `https://api.example.com/api/health` before you sign in.
- Set `NODE_ENV=production` for the API. The session cookie is `Secure` only in production. The local smoke run logged `env: development` because `backend/.env` does not set it.

## Limitations

- The frontend requires a running Node process. It cannot be exported as static files, because the admin and the rewrites need the server.
- `BACKEND_URL` is read at build time. Changing the API address means rebuilding the frontend.
- The first live deployment should follow the steps above and be checked end to end, including a sign-in over HTTPS, an upload, and a restore from backup.
