# Bimgrafx frontend

Next.js 16 (App Router) app. It contains the public site (`src/app/page.tsx`, not yet built out) and the admin CMS under `/admin`.

Written for: developers working on the admin or the public pages.

## Commands

Run from `frontend/`, or from the repository root with `npm --prefix frontend run <script>`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build into `.next` |
| `npm start` | Serves the production build (run `build` first) |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

Use a separate build folder when a server is already running from `.next`:

```bash
NEXT_DIST_DIR=.next-prod npm run build
NEXT_DIST_DIR=.next-prod npm start -- -p 3200
```

## Environment

Copy `.env.example` to `.env.local`.

| Variable | Purpose |
| --- | --- |
| `BACKEND_URL` | Where `/api/*` and `/uploads/*` are forwarded. Default `http://localhost:5000`. Read at startup in development and at build time in production |
| `NEXT_DIST_DIR` | Optional build folder (default `.next`). The E2E suite uses `.next-e2e`, production smoke runs use `.next-prod` |

Do not add `NEXT_PUBLIC_` variables for the API. Every browser request goes through the same origin.

## Layout

| Path | What is there |
| --- | --- |
| `src/proxy.ts` | Sends signed-out visitors from `/admin/*` to the login page. It checks the cookie only. The API checks the session |
| `src/app/(admin)/admin/` | Admin routes (URLs stay `/admin/...`). `(dashboard)/` holds the signed-in pages, `login/` the sign-in form |
| `src/components/admin/` | Admin pages, forms, the media library, the rich-text editor and shared controls |
| `src/components/ui/` | shadcn/Base UI primitives |
| `src/lib/api/` | Fetch client, TanStack Query hooks and API types |
| `src/app/(admin)/globals.css` | Admin styles (Tailwind, shadcn tokens, `.rte-content`). Loaded only by the admin root layout |
| `src/app/(website)/layout.tsx` | Public root layout (own `<html>`/`<body>`, Poppins and Inter). Loads `src/styles/website/website.css` |
| `src/styles/website/` | Public design tokens (`--bgx-*`, scoped to `.website-root`), reset, typography roles, layout and animation CSS. Custom CSS, no Tailwind |

Admin pages are not prerendered (`export const instant = false`) because the session check runs in the browser.

## Documentation

- [../docs/FRONTEND-INTEGRATION.md](../docs/FRONTEND-INTEGRATION.md): how the public site should read the API and images
- [../docs/ADMIN-GUIDE.md](../docs/ADMIN-GUIDE.md): how editors use the admin
- [../docs/TESTING.md](../docs/TESTING.md): the browser test suite
