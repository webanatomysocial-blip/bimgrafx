# Public routes

Single source for the public site's canonical routes, their SEO keys, how navigation avoids 404s, and the redirects that go with the structure.

## Canonical structure (adopted)

Navigation labels are separate from paths. The label "What we offer" is shown whatever its path is.

| Path | SEO key | Status | Notes |
|---|---|---|---|
| `/` | `home` | Built | Homepage |
| `/about` | `about` | Built, not approved (noindex) | Static. About reference: story, journey timeline, vision and mission, office preview, team, Life gallery. "Who we are" in the menu |
| `/services` | `services` | Built, not approved (noindex) | Overview from the reference. "What we offer" in the menu. The four CMS services show their names. Read More stays text until the service pages are built |
| `/services/cad` | `services-cad` | Planned | |
| `/services/design-bim` | `services-design-bim` | Planned | |
| `/services/construction-bim` | `services-construction-bim` | Planned | |
| `/services/as-built` | `services-as-built` | Planned | |
| `/project-delivery` | `project-delivery` | Built, not approved (noindex) | Static. Delivery rows and How to engage us from the reference. "Project Delivery" in the menu |
| `/projects` | `portfolio` | Built, not approved (noindex) | Listing from the portfolio CMS, with the reference filters. "Portfolio" in the menu. The key stays `portfolio` |
| `/projects/[slug]` | none (CMS detail) | Built, not approved (noindex) | Project detail, from the CMS. Not in the manifest. Unpublished or archived projects return 404 |
| `/insights` | `blog` | Built, not approved (noindex) | Listing from the blog CMS. "Blogs" in the menu and "Insights" in the footer. The key stays `blog` |
| `/insights/[slug]` | none (CMS detail) | Built, not approved (noindex) | Article detail, from the CMS. Not in the manifest. Unpublished or archived articles return 404 |
| `/careers` | `careers` | Planned | "Careers" in the menu |
| `/events` | `events` | Built, not approved (noindex) | Static. One event from the reference. "Events" in the menu |
| `/timeline` | `timeline` | Planned | Static |
| `/contact` | `contact` | Built, not approved (noindex) | Reference design. Enquiry form cannot send yet |
| `/privacy-policy` | `privacy-policy` | Planned | No content yet. Do not publish until approved |
| `/terms-of-use` | `terms-of-use` | Planned | No content yet. Do not publish until approved |

Keys are stored in the database (`page_seo.page_key`). A key never changes when its path changes, so saved SEO fields still apply.

Events, Timeline, Careers and the company pages are static. Projects and Insights read the existing CMS. Individual project and article pages use their own CMS SEO fields, and no new tables or CMS modules are added.

The admin uses the same prefixes in its URL previews: `/projects/` and `/insights/`. These are preview strings only; the CMS slugs did not change.

## Changes from the previous structure

| Previous path | Now | Key |
|---|---|---|
| `/what-we-offer` | `/services` | `services` |
| `/portfolio` | `/projects` | `portfolio` |
| `/blog` | `/insights` | `blog` |
| `/inner-events-page` | `/events` | `events` |

None of the previous paths ever rendered a page. The Events link pointed to `/inner-events-page` and was never in the manifest, so it was always plain text.

## Redirects

Redirects are needed only for URLs that were published. None of these was, so no redirect is applied now. The mapping is recorded so it can be applied when a page goes live under the new path:

| From | To | Type | Apply when |
|---|---|---|---|
| `/what-we-offer` | `/services` | 308 permanent | `/services` is live |
| `/portfolio` | `/projects` | 308 permanent | `/projects` is live |
| `/blog` | `/insights` | 308 permanent | `/insights` is live |
| `/inner-events-page` | `/events` | 308 permanent | `/events` is live |
| `/portfolio/:slug` | `/projects/:slug` | 308 permanent | the project detail page is live |
| `/blog/:slug` | `/insights/:slug` | 308 permanent | the article detail page is live |

A redirect to a page that does not exist yet would turn a 404 into another 404, so the rule is added with the target page, not before. These rules go in `next.config.ts` under `redirects()`.

## Pages under development (shell or not yet approved)

`/about`, `/project-delivery`, `/contact` and `/events` are built from the reference but not approved, so they stay noindex and out of the sitemap. A page here is not final until it is approved.

- Each has a sibling `seo.ts` with `indexable: false`, and its `page.tsx` forces `robots: noindex, nofollow` whatever the CMS says.
- `UNDER_DEVELOPMENT_PATHS` in `lib/website/routes.ts` lists these pages (`/about`, `/contact`, `/events`, `/insights`, `/project-delivery`, `/projects`, `/services`). `app/sitemap.ts` leaves those paths out, so a CMS flag cannot add them.
- Admin SEO shows them as active, so their title and description can be set in advance. The noindex rule holds until the path is removed from the list.
- To approve a page: build the design, remove its path from `UNDER_DEVELOPMENT_PATHS`, check its `seo.ts` indexable value, and run `npm run seo:check-pages`.

Planned pages have no `page.tsx`, so their paths return 404 and they are not in the sitemap. Admin SEO lists them as planned and lets their SEO be edited in advance.

## Where the routes are defined

- `frontend/scripts/sync-public-pages.mjs`: `PLANNED_PAGES` lists the planned keys and paths. `npm run seo:sync-pages` writes them to the manifest.
- `frontend/src/generated/public-pages.json`: the manifest. The API reads it too (`backend/src/config/static-pages.ts`).
- `frontend/src/content/website/navigation.ts`: every internal href goes through `liveHref("/path")`. `/` is written directly.
- `frontend/src/lib/website/routes.ts`: a route is live only when its manifest entry has `status: "active"`.
  - `isUnbuiltRoute(href)`: true for an internal path with no live page. External, mail, phone and hash-only values are never unbuilt.
  - `liveHref(path)`: returns the path when live, otherwise null.
  - `isCurrentRoute(href, pathname)`: exact match, or a nested route under the item. `/` matches only the homepage.
- `frontend/src/components/website/shared/Button/Button.tsx`: an unbuilt href renders as a `<span aria-disabled="true">`, not a link.
- `frontend/src/components/website/shared/AnimatedLink/AnimatedLink.tsx`: sets `aria-current="page"` on the current link.

## Adding a page

1. Create the page under `frontend/src/app/(website)/<path>/page.tsx`, with a sibling `seo.ts` that exports `pageSeo` (see `docs/STATIC-PAGE-SEO.md`). Use the key from the table above.
2. Run `npm run seo:sync-pages`. The page becomes active, and its links become live with no edits to `navigation.ts`.
3. If the path replaces an old one, add its redirect (see Redirects).

Until step 2 is done, the link stays as plain text and no 404 appears.

## Hover states

Hover and focus states for links and buttons are in [PUBLIC-MOTION-SPEC.md](PUBLIC-MOTION-SPEC.md) §8.

## Transitions

Internal navigation uses the curtain transition described in `docs/PUBLIC-MOTION-SPEC.md`. It applies to same-origin links only. Modified clicks, new tabs, downloads, `data-no-transition` links, mail, phone and external links keep the browser's own behaviour (`frontend/src/components/website/transitions/PageTransitionProvider.tsx`, `transitionTarget`).

## Tests

- `e2e/tests/transitions.spec.ts`: the curtain, modified-click and external bypass, reduced motion, back navigation, `aria-current`, and plain-text unbuilt items.
- `e2e/tests/navigation.spec.ts`: header, footer and CTA navigation to the shells, back and forward, no intro replay on Home, a slow destination, scroll restore, the hover states, tablet and mobile transitions, and noindex and sitemap exclusion for the shells.
- `e2e/tests/seo.spec.ts`: the admin list shows planned and active pages, and the homepage title saved in admin appears in the rendered page.

The probe route used by the transition tests (`frontend/src/app/(website)/e2e-transition-probe/`) is created by the e2e config and removed in teardown. It is git-ignored.
