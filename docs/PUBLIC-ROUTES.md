# Public routes

Single source for the public site's routes, what each one shows today, and how navigation avoids 404s.

## Approved routes (do not rename)

| Label in navigation | Path | Manifest status | Built today |
|---|---|---|---|
| Home | `/` | active | yes |
| Who we are | `/about` | active (shell, under development) | shell only |
| What we offer | `/what-we-offer` | planned | no |
| Portfolio | `/portfolio` | planned | no |
| Events | `/inner-events-page` | not in manifest | no |
| Blogs | `/blog` | planned | no |
| Contact | `/contact` | active (shell, under development) | shell only |

The Framer reference links to `./about`, `./projects` and `./contact` for some of these. The approved paths above are kept, and the reference's `./projects` maps to `/portfolio`.

Items with no approved route (Project Delivery, Careers, Design, Academy, Automation in the header; Design & PMC, Academy in the footer) render as plain text. They have no href.

## Shell pages (under development)

`/about` and `/contact` exist as shells so that navigation can be tested end to end. Each shows the page name and an "Under development" label, and nothing else. A shell is not a finished page.

- Each has a sibling `seo.ts` with `indexable: false`, and its `page.tsx` forces `robots: noindex, nofollow` whatever the CMS says.
- `UNDER_DEVELOPMENT_PATHS` in `lib/website/routes.ts` is the list of shells. `app/sitemap.ts` leaves those paths out, so a CMS flag cannot add them.
- Admin SEO shows them as active, so their title and description can be set in advance. The noindex rule still holds until the path is removed from the list.
- To approve a page: build the design, remove its path from `UNDER_DEVELOPMENT_PATHS`, check its `seo.ts` indexable value, and run `npm run seo:check-pages`.

## Proposed structure (not applied)

The proposal is a plan for client decision. No approved path has been renamed. The conflicts are listed below.

| Proposed | Approved or existing | Conflict | Decision needed |
|---|---|---|---|
| `/` | `/` | None | Keep |
| `/about` | `/about` (shell) | None | Keep |
| `/services` | `/what-we-offer` (planned, nav "What we offer") | Different path for the same page | Keep `/what-we-offer`, or move to `/services` with a redirect |
| `/services/cad`, `/services/design-bim`, `/services/construction-bim`, `/services/as-built` | None | Depends on the `/services` decision | Add when the service pages are designed |
| `/projects` | `/portfolio` (planned, nav "Portfolio") | Different path for the same page | Keep `/portfolio`, or move to `/projects` with a redirect |
| `/projects/[slug]` | None built. CMS projects exist. | The detail route depends on the `/projects` or `/portfolio` decision | Set when project detail pages are built |
| `/insights` | `/blog` (planned, nav "Blogs") | Different path for the same page | Keep `/blog`, or move to `/insights` with a redirect |
| `/insights/[slug]` | None built. CMS blogs exist. | Same as above | Set when blog detail pages are built |
| `/careers` | None. Nav item "Careers" has no link. | New | Confirm before building |
| `/events` | `/inner-events-page` (nav "Events", not in the manifest). Reference uses `./inner-events-page`. | Different path for the same page | Keep `/inner-events-page`, or move to `/events` with a redirect |
| `/timeline` | None | New | Confirm before building |
| `/contact` | `/contact` (shell) | None | Keep |

Navigation labels stay separate from paths. For example, the label "What we offer" keeps its text whatever the path is.

Events and timeline are static (no CMS). Blog and project detail pages stay on the existing CMS fields, and no new tables or CMS modules are proposed.

## Redirects that would be needed

Only if a proposed path replaces an approved one. None is applied now, and no redirect is needed for the current paths, since none of them is live yet.

| From (approved) | To (if the proposal is adopted) | Type |
|---|---|---|
| `/what-we-offer` | `/services` | Permanent (308) |
| `/portfolio` | `/projects` | Permanent (308) |
| `/blog` | `/insights` | Permanent (308) |
| `/inner-events-page` | `/events` | Permanent (308) |
| `/blog/[slug]`, `/portfolio/[slug]` (if these were ever published) | `/insights/[slug]`, `/projects/[slug]` | Permanent (308), one rule per prefix |

Redirects go in `next.config`, so they run before the page. Also update the sitemap and the manifest keys (the keys stay as they are, so saved SEO overrides still apply).

## Where the routes are defined

- `frontend/src/content/website/navigation.ts`: every internal href goes through `liveHref("/path")`. `/` is written directly.
- `frontend/src/lib/website/routes.ts`: reads `frontend/src/generated/public-pages.json` (the manifest written by `npm run seo:sync-pages`). A route is live only when its manifest entry has `status: "active"`.
  - `isUnbuiltRoute(href)`: true for an internal path with no live page. External, mail, phone and hash-only values are never unbuilt.
  - `liveHref(path)`: returns the path when live, otherwise null.
  - `isCurrentRoute(href, pathname)`: exact match, or a nested route under the item (`/blog/x` marks `/blog`). `/` matches only the homepage.
- `frontend/src/components/website/shared/Button/Button.tsx`: a button whose href is unbuilt renders as a `<span aria-disabled="true">`, not a link. The homepage "Start a Project" button now links to the `/contact` shell. It would render in this state again if that page were removed.
- `frontend/src/components/website/shared/AnimatedLink/AnimatedLink.tsx`: sets `aria-current="page"` on the link for the current route.

## Adding a page

1. Create the page file under `frontend/src/app/(website)/<path>/page.tsx`, with a sibling `seo.ts` that exports `pageSeo` (see `docs/STATIC-PAGE-SEO.md`).
2. Run `npm run seo:sync-pages`. The manifest gets the new entry, and `status` moves to `active` once the page is connected.
3. The navigation link becomes live on the next build, with no edits to `navigation.ts`.

Until step 2 is done, the link stays as plain text and no 404 appears.

## Hover states (round 5)

Hover and focus states for the links and buttons on these routes are in [PUBLIC-MOTION-SPEC.md](PUBLIC-MOTION-SPEC.md) §8.

## Transitions

Internal navigation uses the curtain transition described in `docs/PUBLIC-MOTION-SPEC.md`. It applies to same-origin links only. Modified clicks, new tabs, downloads, `data-no-transition` links, mail, phone and external links keep the browser's own behaviour (`frontend/src/components/website/transitions/PageTransitionProvider.tsx`, `transitionTarget`).

## Tests

`e2e/tests/transitions.spec.ts` covers the curtain, modified-click and external bypass, reduced motion, back navigation, `aria-current`, and plain-text unbuilt items. `e2e/tests/navigation.spec.ts` covers header, footer and CTA navigation to the shells, back and forward, no intro replay on Home, a slow destination, scroll restore, the hover states, tablet and mobile transitions, and noindex and sitemap exclusion for the shells. The probe route used by the tests (`frontend/src/app/(website)/e2e-transition-probe/`) is created by the e2e config and removed in teardown. It is git-ignored.
