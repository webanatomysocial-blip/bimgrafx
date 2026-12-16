# Public routes

Single source for the public site's routes, what each one shows today, and how navigation avoids 404s.

## Approved routes (do not rename)

| Label in navigation | Path | Manifest status | Built today |
|---|---|---|---|
| Home | `/` | active | yes |
| Who we are | `/about` | planned | no |
| What we offer | `/what-we-offer` | planned | no |
| Portfolio | `/portfolio` | planned | no |
| Events | `/inner-events-page` | not in manifest | no |
| Blogs | `/blog` | planned | no |
| Contact | `/contact` | planned | no |

The Framer reference links to `./about`, `./projects` and `./contact` for some of these. The approved paths above are kept, and the reference's `./projects` maps to `/portfolio`.

Items with no approved route (Project Delivery, Careers, Design, Academy, Automation in the header; Design & PMC, Academy in the footer) render as plain text. They have no href.

## Where the routes are defined

- `frontend/src/content/website/navigation.ts`: every internal href goes through `liveHref("/path")`. `/` is written directly.
- `frontend/src/lib/website/routes.ts`: reads `frontend/src/generated/public-pages.json` (the manifest written by `npm run seo:sync-pages`). A route is live only when its manifest entry has `status: "active"`.
  - `isUnbuiltRoute(href)`: true for an internal path with no live page. External, mail, phone and hash-only values are never unbuilt.
  - `liveHref(path)`: returns the path when live, otherwise null.
  - `isCurrentRoute(href, pathname)`: exact match, or a nested route under the item (`/blog/x` marks `/blog`). `/` matches only the homepage.
- `frontend/src/components/website/shared/Button/Button.tsx`: a button whose href is unbuilt renders as a `<span aria-disabled="true">`, not a link. The homepage "Start a Project" button (`/contact`) is in this state today.
- `frontend/src/components/website/shared/AnimatedLink/AnimatedLink.tsx`: sets `aria-current="page"` on the link for the current route.

## Adding a page

1. Create the page file under `frontend/src/app/(website)/<path>/page.tsx`, with a sibling `seo.ts` that exports `pageSeo` (see `docs/STATIC-PAGE-SEO.md`).
2. Run `npm run seo:sync-pages`. The manifest gets the new entry, and `status` moves to `active` once the page is connected.
3. The navigation link becomes live on the next build, with no edits to `navigation.ts`.

Until step 2 is done, the link stays as plain text and no 404 appears.

## Transitions

Internal navigation uses the curtain transition described in `docs/PUBLIC-MOTION-SPEC.md`. It applies to same-origin links only. Modified clicks, new tabs, downloads, `data-no-transition` links, mail, phone and external links keep the browser's own behaviour (`frontend/src/components/website/transitions/PageTransitionProvider.tsx`, `transitionTarget`).

## Tests

`e2e/tests/transitions.spec.ts` covers the curtain, modified-click and external bypass, reduced motion, back navigation, `aria-current`, plain-text unbuilt items and the disabled CTA. The probe route used by the tests (`frontend/src/app/(website)/e2e-transition-probe/`) is created by the e2e config and removed in teardown. It is git-ignored.
