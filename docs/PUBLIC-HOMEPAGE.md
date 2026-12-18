# Public homepage

Written for: engineers working on the public website. Reference: `https://bimgrafxv2.framer.website/version-2`.

## Section order

`app/(website)/page.tsx` renders, in order:

1. `Hero` (approved), with its own `HeroIntro` entrance. The site-wide intro was removed in round 7; see `docs/PUBLIC-MOTION-SPEC.md` §1.
2. `HomeAbout`: heading, footer row ("More about us" and the copyright line), and four statistic tiles with static figures.
3. `HomeEvents`: static events from `content/website/events.ts` (not CMS). Tabs filter by status.
4. `HomeFeaturedProjects`: the featured projects carousel, then the Mosque - Dubai reveal (static content, `homeShowcase`).
5. `ServiceShowcase` with the homepage's services (`homeServiceNumbers`). It passes the "View all services" link.
6. `HomeProcess`, `HomeTeam`, `HomeFaq`, `HomeCareers`, `HomeBlog`.
7. The global Offices block from the layout, after the last section.

Statistics and the reveal are part of the About and Featured sections. They are not independent sections in the reference or here.

## Data

- Featured carousel cards: `getProjects({ featured: true, limit: 12 })`. The reveal photograph is static (`homeShowcase`), not from the CMS. The API returns published, featured projects only. Drafts and archived projects never appear. Order is the CMS order, the same as the Projects listing. The lead project is the first with a cover image.
- Latest insights: `getBlogs({ limit: 4 })`, published only, in the same order as the Insights listing. The first card links to its article. "All articles" goes to `/insights`.
- Outages: `fetchPublic` throws on any error other than 404, so a backend failure is not cached and is not shown as an empty list. The homepage does not catch the error, which matches the Projects and Insights listings. A 404 returns null.
- Empty state: each CMS section shows a `role="status"` message when the list is empty. This is separate from an outage.
- Events, the statistics, the Process steps, the team, the FAQ and the Careers copy are static content. Careers copy is provisional. The client counts (80+ and 25+ in the stored copy) are provisional.

## Responsive status

Measured before the round 7 changes (the carousel, FAQ, team, footer and CTA). Those sections have not been re-measured at each width:

| Width | Result |
| --- | --- |
| 1920, 1440, 1280 | Sections match the reference within a few pixels. Document height at 1440: 16581 against 16582. |
| 1024 | Process (1998) and Blog (1969) match. About, Events, Careers and Offices are within about 20px. Services is 44px taller. Team is 87px taller, and FAQ is about 50px shorter (the last item's open state differs in the reference). |
| 768 | Process, Blog and Offices match. Services is 77px taller. Team is 98px taller (locations, see below). |
| 390 | Process matches exactly. About is within 3px. Services is 77px taller. Team is 98px taller (locations). FAQ is 24px shorter. |

Known differences, each a decision rather than a missing fix:

- **Featured below 1200px.** The reference's tablet and mobile layouts do not render the Featured heading, "View More Projects" or cards at all (their text is absent from the DOM at 1199, 1024, 768 and 390, and present at 1280). This site keeps the Featured block at every width, because featured projects are approved homepage content. The reveal below it is pinned at every width, as in the reference.
- **Team locations.** The reference shows the location line ("INDIA & UAE") at 1440 but not below 1200px. Locations stay at every width here. This adds about 23px per member.
- **Team link box.** "View the team" is the shared grey button (52px). The reference's tablet link is about 40px, so the photographs start about 18px lower here.
- **Hero height at 1024 and below.** The reference's intro and hero measure 1096px at 1024 and 1010px at 768. This site's hero is `100svh` (900px in the test viewport). The hero is approved and was not changed.
- **Services height at 1024 and below.** The block is 44px (1024) to 77px (768 and 390) taller than the reference. At 1024 the label, title, lead and link row sit at the reference offsets, so the extra height is further down. It has not been traced to one element yet.
- **Global footer.** At 1024 the reference shows no footer text, and this site renders its footer (about 1646px tall, global layout). The footer is approved and was not changed.
- **Services photo below 1200px.** The reference's tablet photo is a full-width 900px block, which matches. The Services heading is 40px on the homepage (set through the `--service-title-*` variables) and stays 54px and 34px on the inner Services page.

## Animation

See `docs/PUBLIC-MOTION-SPEC.md`, section 9 (Homepage sections).

## Tests

- `e2e/tests/homepage.spec.ts`: eight checks, each run on the desktop, tablet and mobile projects (24 runs; the run also includes the auth setup test). Covers section order, the statistics counting up once in view and their final figures, featured projects (only the featured, published project, linked to its page), latest insights (four published articles, View All), events tabs, FAQ, no horizontal overflow and no pin spacers, and reduced-motion final values (figures are static, as on the reference).
- Synthetic data is seeded only into `bimgrafx_test` (`backend/tests/e2e/content-fixtures.ts`). The lead project's cover is a copy of `e2e/fixtures/e2e-sample.png`.

Not covered by the spec yet: the blog and project card link navigation beyond the first card, the empty-state messages, the outage behaviour, and the "View all services" link.

## Verification commands

```bash
npm run typecheck
npm --prefix frontend run lint
npx playwright test -c e2e/playwright.config.ts tests/homepage.spec.ts
npm --prefix frontend run build   # with the backend running on port 5000
```
