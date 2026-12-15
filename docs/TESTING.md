# Testing

Written for: developers and whoever signs off a release.

## Suites

| Command | Needs a database | What it covers | Last verified |
| --- | --- | --- | --- |
| `npm test` | No | Unit tests: file type detection from bytes, HTML sanitising, slugs, reading time, publish-time truncation, pagination, validator defaults and PATCH semantics, role permissions, and the database safety rules (test-name guard, fail-closed `DB_NAME`, `--target` and `--dry-run` parsing, connected-database check with a fake connection) | 33 of 33 pass (2026-12-15) |
| `npm run test:integration` | Yes, a `*_test` database | Three files, each in its own process. **API** (51): login and cookie flags, logout revocation, CSRF and origin rejection, content sanitising, draft and scheduled visibility, optimistic concurrency, unpublishing only with confirmation (single and bulk), editor vs admin permissions, last-admin protection, upload access rules, WebP conversion, SVG rejection, media references and 409 on delete, taxonomy reassignment, public filters, dashboard totals, disk usage and activity reflecting real operations. **Rate limits** (4): public reads have their own budget, login stays strict, a forged `X-Forwarded-For` cannot reset it, the admin budget is separate. **Revalidation** (5): tags and shared secret sent after blog, settings and taxonomy writes, and a failing public site never fails a save | 60 of 60 pass (2026-12-15) |
| `npm run test:e2e` | Yes, `bimgrafx_test` only (reset on every run) | Playwright in Chromium: sign-in and sign-out, expired session sent to sign-in with a message, signed-out redirects, editor vs admin navigation and API refusals, blog create/save/publish, update keeps a live post live, move to draft asks first, leaving a form with unsaved edits asks first, stale-save refusal, portfolio category, project with gallery, inline reordering with reload, media upload with files checked on disk, search and delete, every admin route, settings save and restore, the public revalidation endpoint (401, 422, 200), and layout at desktop, tablet and mobile widths. Accessibility (axe, WCAG 2.1 A/AA) on 13 admin pages and on the open unsaved-changes dialog | 37 pass and 1 skipped by design, in dev and in production mode (2026-12-15). The skip is the mobile-only navigation check, which only runs in the mobile project. |
| `npm run typecheck` | No | TypeScript for the API (including tests) and the frontend | Passes (2026-12-15) |
| `npm run lint` | No | ESLint for the frontend | 0 errors, 0 warnings (2026-12-15) |
| `npm run build` | No | Production build of the API and the frontend | See the production build notes below |

Every E2E test fails if the page reports an uncaught error, a console error, a failed request, or an unexpected HTTP error from a page, the API or uploads. Known, deliberate responses (for example a wrong password) are declared in the test.

## Integration test safety

- The suite refuses to run unless `TEST_DB_NAME` (default `bimgrafx_test`) ends in `_test` and is not `bimgrafx`. The check is `assertTestDatabase` in `backend/src/config/db-safety.ts`. The suite sets `BGX_TEST_RUN=1`, so the migration runner it starts applies the same check.
- `npm run db:reset-test` does the same reset on its own, leaving zero accounts and zero sessions. It checks the connected database name before dropping anything.
- Before each run it **drops and recreates every table in the test database**, then applies `database/schema.sql` and the migrations, and creates one admin and one editor with random passwords. Never point `TEST_DB_NAME` at the development or production database.
- Uploads go to a temporary folder that is deleted at the end.

## E2E test safety

- `e2e/playwright.config.ts` seeds `bimgrafx_test` (same guard) and creates two test accounts, `e2e-admin@example.test` and `e2e-editor@example.test`. Passwords are generated for each run and passed through the environment only. Nothing is written to `.env` or the repository.
- The API runs on port 5100 and the frontend on 3100 (or 3200 and 5200 in production mode), so a server already running on 3000 or 5000 is never touched.
- Uploads go to a temporary folder (`bgx-e2e-uploads` in the system temp directory). The real storage folder is not used.
- Session cookies are saved under `e2e/.auth/` for the run and deleted at the end (`e2e/.auth/` is git-ignored).
- Traces and video are off, because traces record request headers, which include session cookies. Failure screenshots are kept in `test-results/` (git-ignored).
- The frontend build for E2E goes to `.next-e2e`; production smoke builds go to `.next-prod`. The dev server's `.next` folder is never touched.

## Running the E2E suite

Install the browser once: `npx playwright install chromium`.

Development mode (default):

```bash
npm run test:e2e
```

Production mode. Build first, with the rewrite target set to the production test API:

```bash
npm --prefix backend run build
NEXT_DIST_DIR=.next-prod BACKEND_URL=http://127.0.0.1:5200 npm --prefix frontend run build
E2E_TARGET=production E2E_WEB_PORT=3200 E2E_API_PORT=5200 npm run test:e2e
```

The production run starts `node dist/server.js` with `NODE_ENV=production`, so cookies are `Secure` as they will be on the live site.

## Creating the test database

Once, as a MySQL administrator:

```sql
CREATE DATABASE bimgrafx_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON bimgrafx_test.* TO 'bimgrafx_user'@'localhost';
```

The database user in `backend/.env` needs these privileges. The integration suite and the E2E seed both use the `DB_*` settings from `backend/.env`, with `DB_NAME` replaced by the test database name.

## Known gaps

- The accessibility scan (`e2e/tests/accessibility.spec.ts`) uses axe and fails on serious or critical WCAG 2.1 A/AA issues. It runs on the 13 admin pages and on the open unsaved-changes dialog. Moderate issues are not asserted. Keyboard-only navigation of the whole admin and the focus order inside every dialog are not tested automatically; the unsaved-changes dialog is checked to close on Escape, but focus return is not asserted.
- The rate-limit tests use small limits set through environment variables, so the production defaults (for example 10 login attempts per 15 minutes) are not exercised by the suite. Caching on the public site is not tested because the public site is not built yet.

- E2E runs in Chromium only. Firefox and Safari are not tested.
- E2E covers a desktop, tablet and mobile width in one browser. It does not test real devices or touch gestures beyond the layout checks.
- The MySQL version used locally is 9.6. MariaDB and older MySQL releases are not tested.
- Nothing has been tested on the live WHM/cPanel host. See [DEPLOYMENT.md](DEPLOYMENT.md#verified-and-not-verified).
- Integration tests cover the public API through HTTP. They do not measure performance or caching headers from a CDN.

## Adding tests

- Pure logic goes in `backend/tests/unit/`. Keep these free of database and network calls.
- Anything that needs MySQL goes in `backend/tests/integration/`. Use the `_test` guard and clean up.
- Browser flows go in `e2e/tests/`. Use the `watch` fixture from `e2e/support/fixtures.ts`, which fails on unexpected console errors and HTTP responses. If a test deliberately triggers an error status, declare it with `watch.allow(pattern, status)`.
- Name tests after the behaviour, for example "keeps drafts out of the public API".
