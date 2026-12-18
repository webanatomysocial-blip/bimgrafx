# Project Delivery visual and motion audit

Scope: the Project Delivery page only (`/project-delivery`). Reference: `https://bimgrafxv2.framer.website/project-delivery`. Local: `http://localhost:3000/project-delivery` (dev server for layout measurements; production build and E2E are listed below). Branch `feature/public-website`, built on `2d93c2f`.

Shared components touched: `PageHero` (opt-in props only), `Reveal` (optional `distance` and `duration`, defaults unchanged). Services, homepage and About were re-tested as regression checks.

## What changed

- Hero: `PageHero` receives the Project Delivery props. The photo parallaxes (`imageParallax`, image moves 0.4 times the scroll inside the clipped hero, no pin). CTA cell width `calc(25vw - 76px)` gives a 340 px CTA at 1440, as in the reference. Shade is flat 0.36, which matches the reference brightness ratio (0.646). Intro is 600 px wide. Phone, small, tablet and laptop top insets are set per page (`insetTop`), so the Services bands are unchanged.
- Delivery rows: image height 362 for all six rows (was 394 for rows 2 to 6). The text group reveals with a 40 px travel, 0.225 s delay and 0.95 s duration. Photos do not wait.
- Engagement section: copy header gap 30 px (description 600 px wide), CTA label cell 263 px (total 315 px). Stage is 1260 x 1056 with a 126 px top margin. Cards are opaque `#14151b`, body max width 300 px (three-line wrap as in the reference).
- Engagement animation (desktop, 1200 px and up): one scrubbed GSAP timeline on the stage (scroll 3142 to 3912). The central photo grows from scale 0 to 1 with opacity 0 to 1. The portrait and card grid move on separate keyframe layers: the cards pin earlier (about 3600) and the portrait moves on its own (sticky near 3950). Cards slide from plus or minus 196 px and fade from 0.2. Icons scale from 0.3. Reverse scrolling replays the same timeline. Reduced motion skips the timeline.
- Probe scripts (untracked until this commit): `scripts/visual-audit/project-delivery-probe.mjs`, `engage-curve.mjs`, `reveal-curve.mjs`, `hero-bands.mjs`.

## Measured results (1440 x 900, dev server)

Hero
- Heading box 40, 636, 680 x 125: matches the reference exactly.
- Intro top 774 and wrap match.
- Parallax: image document top equals 0.4 times scroll (168 at scroll 421), as in the reference.
- Architectural lines at x 40, 380, 720, 1060 and 1400 in both screenshots.

Delivery rows
- Image tops 1020, 1382, 1744, 2106, 2468 and 2830 match the reference exactly, all 362 px high.
- Project Management title at 1100 matches after the 40 px reveal travel.
- Reveal per frame (ancestor level): reference starts about 225 ms after the trigger and runs about 950 ms. Local now matches the delay and duration. The finish differs by about 150 ms (local fully visible about 1.0 s, reference about 1.18 s). Trigger scroll differs by about 90 to 100 px (local triggers earlier). Recorded as a minor difference.

Engagement
- Heading 3432 and intro 3520 match the reference.
- Document height 6789, the same as the reference.
- Portrait top within 19 px of the reference from 3600 to 4200 (3600 at 322 vs 311; 3700 at 264 vs 256; 3800 at 205 vs 202; 3900 and 4000 match).
- Card x offsets match within 1 px from 3500 to 4800.
- Get in Touch button at x 1031 to 1346 (reference 1035 to 1350), 4 px.
- Card body is about 7 px lower at rest than the reference.

Offices and footer
- UAE and USA labels 5078 (reference 5119), 41 px higher. Footer Back to top 5554 (reference 5609), 55 px higher. Document height is the same (6789).
- The shared Offices frame (460 px) is not changed for this page, as the brief requires. Same open decision as the Services backlog (B2).

Responsive
- Hero at 1199: heading 223, intro 299, CTA 385 to 386 (reference 223, 299, 385). At 768: 232, 292, 376. At 500 to 599: 221, 281, 387. At 390: heading 180 vs 186, intro 300 vs 294, CTA 428 vs 422 (6 px each). At 320: heading 180 vs 175.
- Band-edge slivers: at 430 px the reference is 186 and local 221; at 600 px local 221 and reference 232; at 769 to 800 px reference 232 and local 223. These come from the shared band edges that Services depends on. Left unchanged.
- Rows below 1200 follow the measured CSS (260 px photos, first row 380 px, text-first on photo-right rows). Document height is longer than the reference (1199: 8520 vs 7048; 768: 8669 vs 7241; 390: 9748 vs 8604). The main cause is the approved unique copy, which replaces the reference's repeated Project Management copy. Structure matches.
- Mobile engagement: stacked card pitch 891 vs 888 (matches). Heading to first card distance 414 vs 377 (37 px). Intro is six lines at 390 vs five in the reference. Open; not changed in this pass.

## Accepted differences

- Header: the reference header is `position: relative` and sits at viewport top -53 px for scroll 0 to 421, on all four reference pages (`/version-2`, `/what-we-offer`, `/projects`, `/contact`). This is site-wide Framer behaviour, so the shared header is not changed. The local header stays fixed and visible (approved).
- Card description font: the reference uses Golos Text Variable (17 px, 400). Local uses Inter, because the brief restricts the site to Poppins and Inter. Card titles and descriptions are slightly greyer in the reference; not changed.
- Keyboard: the reference cards are not focusable; local engagement cards are not focusable either (no interaction added).
- Reveal finish: about 150 ms, as above.

## Checks

- `npx tsc --noEmit -p .` in `frontend`: passes.
- ESLint on the changed TypeScript files: passes.
- Dev E2E (`project-delivery`, `services`, `homepage`, `about`): 39 of 39 passed.
- Production build (`NEXT_DIST_DIR=.next-prod BACKEND_URL=http://127.0.0.1:5100`, test API running on 5100 during the build, stopped by PID afterwards): passes. The disposable `bimgrafx_test` database was seeded first; the main database was not touched.
- Production E2E (`E2E_TARGET=production`, same four specs): 39 of 39 passed.

## Not measured

- Production navigation timing to this page (backlog B3 in `VISUAL-AUDIT-PROGRESS.md`). Measure with `hero-timeline.mjs --mode nav` on the production build.
- Animation frame set is in the scratch folder, not in the repo: `/private/tmp/claude-501/s/780756726310/scratchpad/pd/` (reference and local hero at scroll 0 and 421, engagement at 3950, reveal curves).
- Mobile engagement header spacing (above).
