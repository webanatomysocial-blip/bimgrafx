# Bimgrafx

The Bimgrafx website is three pieces in one repository:

- **Public website**: Next.js App Router in `frontend/`. Its homepage is unchanged by the CMS work.
- **Express API**: TypeScript in `backend/`. MySQL via `mysql2`, no ORM. Serves the public read-only API and the admin API.
- **Admin CMS**: Next.js routes under `/admin` in `frontend/`. Blogs, portfolio projects, media library, categories, tags, services, users, activity, settings and profile.

Status: the admin CMS and API are built and tested locally (unit, integration and browser tests). The public website is not built yet. The live WHM/cPanel host has not been tested; see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md#verified-and-not-verified).

## Quick start (development)

Requirements: Node.js 22, MySQL 8 or 9, a MySQL user with privileges on the `bimgrafx` database.

```bash
npm install                      # root (concurrently)
npm --prefix backend install
npm --prefix frontend install

cp backend/.env.example backend/.env       # then fill in DB_* and JWT_SECRET
cp frontend/.env.example frontend/.env.local

npm run db:migrate -- --dry-run   # lists pending migrations, changes nothing
npm run db:migrate -- --target=<DB_NAME>   # applies database/migrations/*.sql once each (target must match DB_NAME)
npm run db:reset-test              # rebuilds the disposable *_test database only
npm run create-admin             # creates the first admin from ADMIN_* in backend/.env
npm run dev                      # API on :5000; the site and admin on :3000 start once the API reports a connected database
```

Open http://localhost:3000/admin and sign in. `BACKEND_URL` in `frontend/.env.local` must point at the API (default `http://localhost:5000`).

Create the base tables on a brand-new database with `database/schema.sql` before running migrations. `database/seed.sql` adds the starter services and categories.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | API (`tsx watch`) first, then the frontend (`next dev`) once `/api/health` reports a connected database. Gives up with the reason after 60 s (`DEV_API_TIMEOUT_MS`). `npm --prefix backend run dev` and `npm --prefix frontend run dev` still run each side alone |
| `npm run build` | Compiles the API to `backend/dist` and builds the frontend |
| `npm start` | Runs the compiled API (`node dist/server.js`) |
| `npm run typecheck` | `tsc` for the API (including tests) and the frontend |
| `npm run lint` | ESLint for the frontend |
| `npm test` | API unit tests (no database needed) |
| `npm run test:integration` | API integration tests against a `*_test` database (see [docs/TESTING.md](docs/TESTING.md)) |
| `npm run test:e2e` | Browser tests with Playwright against `bimgrafx_test` on ports 3100/5100. Run `npx playwright install chromium` once first |
| `npm run db:migrate -- --target=<DB_NAME>` | Applies pending migrations to the named database (`--dry-run` lists them without changes) |
| `npm run db:reset-test` | Rebuilds the disposable `bimgrafx_test` database (refuses any other name) |
| `npm run create-admin` | Creates the first admin from `ADMIN_*` variables |

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): layers, auth model, media pipeline, publishing rules
- [docs/API.md](docs/API.md): every endpoint, permissions, response shapes
- [docs/DATABASE.md](docs/DATABASE.md): schema, migrations, time zones
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): cPanel / WHM Node.js hosting, environment, backups
- [docs/ADMIN-GUIDE.md](docs/ADMIN-GUIDE.md): how editors and admins use the CMS
- [docs/FRONTEND-INTEGRATION.md](docs/FRONTEND-INTEGRATION.md): how the public site reads content
- [docs/TESTING.md](docs/TESTING.md): test suites, the E2E setup, and how to run them safely

## Security notes

- The session JWT is in an HTTP-only, `SameSite=Strict` cookie. Frontend code never stores tokens. The CSRF token lives only in memory.
- Secrets live in `backend/.env` and `frontend/.env.local`, which are git-ignored. Nothing with a secret is prefixed `NEXT_PUBLIC_`.
- Uploads are checked by their bytes. SVG and HTML are rejected. Originals and documents are private and only served through an authenticated endpoint.
