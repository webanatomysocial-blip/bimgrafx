# Database

Written for: anyone creating, migrating or restoring the database.

## Connecting

The app, the migration runner, the integration tests and the E2E seed all open connections through `backend/src/config/db-connection.ts`. Settings come from the environment only:

| Variable | Use |
| --- | --- |
| `DB_SOCKET_PATH` | Unix socket path. Preferred when the database runs on the same machine. Set to the server's socket, for example `/var/lib/mysql/mysql.sock` on cPanel/WHM or the Homebrew socket on macOS. |
| `DB_SSL_CA_PATH` | Path to the CA certificate for a TCP connection that uses TLS. The certificate is verified (`rejectUnauthorized: true`). Never turn verification off. |
| `DB_HOST`, `DB_PORT` | TCP host and port, used when no socket is set. Default `localhost:3306`. |

Why the socket: MySQL 8 and 9 use `caching_sha2_password` by default. Over a plain TCP connection without TLS, the first login for a user needs the server's RSA public key. That key is only sent when the server's authentication cache is warm, so a fresh connection can fail with `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` even with the right password. A Unix socket connection is allowed to use full authentication without TLS, so it does not hit this. The fix is the connection setting, not the account: do not switch the user to `mysql_native_password`, reset the password or change the server's TLS settings to make it pass.

Check a fresh connection with the app's pool (the migration runner and the test reset use the same helper):

```bash
cd backend
npx tsx -e "import('./src/config/database.ts').then(async (m) => { const [r] = await m.db.query('SELECT DATABASE() AS db'); console.log(r); await m.closeDatabase(); })"
```

The output names the database the connection is using. Run the migration dry run before any change: `npm run db:migrate -- --dry-run`.

## Setup

1. Create the database and a user with privileges on it only:

   ```sql
   CREATE DATABASE bimgrafx CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'bimgrafx_user'@'localhost' IDENTIFIED BY '<strong password>';
   GRANT ALL PRIVILEGES ON bimgrafx.* TO 'bimgrafx_user'@'localhost';
   ```

2. Create the base tables: run `database/schema.sql` (idempotent, `CREATE TABLE IF NOT EXISTS`).
3. Run `npm run db:migrate -- --dry-run` to list pending migrations without changing anything, then `npm run db:migrate -- --target=<DB_NAME>` to apply them. This applies every file in `database/migrations/` in name order, once each, and records it in `schema_migrations`.

   **Safety rules (`backend/src/config/db-safety.ts`).**
   - Before connecting, the runner prints the target database, host, port and mode.
   - A non-test database needs `--target=<exact name>`. Without it the runner refuses and changes nothing, so a plain `npm run db:migrate` cannot change a live database by accident. The name must match `DB_NAME` exactly.
   - A test run (`BGX_TEST_RUN=1`) may migrate only a database whose name ends in `_test`, and never `bimgrafx`. It needs no flag, because the test databases are disposable.
   - `DB_NAME` must be set and must be a plain name (letters, digits, underscores). A missing or unusual name stops the run.
   - After connecting, the runner checks `SELECT DATABASE()` against the expected name before any statement that changes data.
   - Unknown arguments are an error, so a typo cannot be ignored.
4. Optional starter content: `database/seed.sql` (services and categories).
5. Create the first admin: `npm run create-admin` (reads `ADMIN_*` from `backend/.env`; the password must be at least 12 characters).

## Migrations

| File | What it adds |
| --- | --- |
| `001_cms_foundation.sql` | `users.last_login_at`, `users.password_changed_at`; media type, thumbnail/original paths and sizes; blog reading time, social image, canonical and Open Graph fields; project social image and SEO fields; indexes for listing and filtering; `tags`, `blog_tags`, `user_sessions`, `activity_logs` |
| `002_content_versions_and_media_lookup.sql` | `blogs.version` and `projects.version` (`INT UNSIGNED`, default 1) for optimistic concurrency; indexes on `media.file_path` and `media.thumbnail_path` so the upload access check does not scan the table. Existing rows get version 1. Additive only |

Rules for changing the schema:

- Never edit a migration that has run. Add a new numbered file.
- Migrations must not drop data. Use `ADD COLUMN`, new tables and new indexes. Rename or drop only in a later migration, after the code no longer uses the old column, and only with a backup taken first.
- Run `npm run db:migrate` on a copy first.
- **Main database history (2026-12-15).** `schema_migrations` in the development database lists `001_cms_foundation.sql` and `002_content_versions_and_media_lookup.sql`. Migration 002 was applied there by an early E2E setup run that connected to the wrong database, before the test-database guard existed. Read-only checks found the `version` columns, both media indexes and every table intact, so the migration was kept and not rolled back.
- Migrations run against the database named in `DB_NAME`, and only after the safety rules in step 3 pass. The integration suite, the E2E seed, the E2E config and the reset script all set `DB_NAME` to the test database before they call the runner, and they check the live connection (`SELECT DATABASE()`) before dropping anything.
- **Reset the test database:** `npm run db:reset-test`. It refuses any name not ending in `_test`, confirms the connected database, drops every table in that database only, applies `database/schema.sql` and then the migrations, and leaves zero users and zero sessions. Accounts and content are created by the suites themselves, per run, with synthetic data only.

## Tables (main ones)

| Table | Purpose |
| --- | --- |
| `users` | Accounts: `role` (`admin`, `editor`), `is_active`, bcrypt `password_hash`, `last_login_at` |
| `user_sessions` | One row per sign-in: UUID id, CSRF token, `expires_at`, `revoked_at` |
| `blogs`, `blog_categories`, `blog_tags`, `tags` | Posts and their taxonomy |
| `projects`, `project_categories`, `project_services`, `services`, `project_images` | Portfolio projects, categories, services, gallery (ordered by `display_order`) |
| `media` | Uploaded files: `media_type`, `file_path`, `thumbnail_path`, `original_path`, sizes, dimensions, alt text |
| `blogs.version`, `projects.version` | Save counter checked by `expectedVersion` on updates |
| `settings` | Key/value site settings (`setting_key`, `setting_value`) |
| `activity_logs` | Who changed what and when, with IP address, no secrets |
| `schema_migrations` | Which migration files have run |

Foreign keys link content to users, categories and media. Media deletion is blocked by the API while referenced, so the database never holds dangling images.

## Time zones

- The pool connects with `timezone: "Z"`, and each connection sets `time_zone = '+00:00'`. All `DATETIME` values are UTC.
- The API formats publish times in UTC. The admin converts them to the browser's local time for display and input.
- Publish visibility compares against `UTC_TIMESTAMP()`.
- Publish times are truncated to whole seconds before storage (see [ARCHITECTURE.md](ARCHITECTURE.md#publishing-rules)).

## Backups

- Back up the database with `mysqldump --single-transaction bimgrafx > bimgrafx-$(date +%F).sql` on a schedule.
- **Privilege check.** On MySQL 9.6 the application user (`bimgrafx_user`) does not have `RELOAD` or `FLUSH_TABLES`, and `mysqldump` then fails with `Couldn't execute 'FLUSH … TABLES': Access denied` even with `--single-transaction --skip-lock-tables --no-tablespaces`. Use a dedicated backup user with `RELOAD` (or `FLUSH_TABLES`), or dump with a tool that reads inside one consistent snapshot transaction. Test the backup before you rely on it.
- Back up the upload folder (`UPLOAD_DIR`) at the same time. Media rows point at files, so a database backup without the files is incomplete.
- Restore into an empty database, then run `npm run db:migrate`. It is a no-op if the backup already contains every migration.
