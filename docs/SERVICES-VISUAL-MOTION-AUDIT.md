# Services page: visual and motion audit

Status: **closing pass complete.** Services geometry, the nine photo transitions and the ecosystem reveal are measured against the reference and match within 1 to 3 px. The closing pass checked the Our Work hover, the ecosystem translucency and interactions, upward scrolling, hero load on cold load, refresh and client navigation, the 1199/1200 breakpoint and the tablet heading offsets. Accepted minor differences are listed below. Two items remain open: the mobile showcase pitch and the Offices and footer position below 1200 px.

Reference: `https://bimgrafxv2.framer.website/what-we-offer`. Local: `/services` (noindex until approved).

Measurement setup: headless Chromium, 1440 x 900 viewport with no scrollbar (the reference and local share it). Earlier numbers in this file came from a browser with a 15 px scrollbar and are superseded. Last verification: 2026-12-18.

## Commits (on `feature/public-website`, not merged)

| Commit | Change |
|---|---|
| `97cb9a1` | Hero load: photo scale 1.3 to 1 with a 0.13 s delay, gradient shade, title fit |
| `f2b27e0` | Ecosystem reveal timing; logo moved above the panel; reduced motion covers hover rules |
| `383f4d8` | Industries photos 421 px on a 412 px pitch; captions 30 px above the photo bottom |
| `6a0a480` | Offices label at the reference position (Services variant only) |
| `d47a2c7` | Inline showcase photos 21 px in from each edge at 1199 and below (shared with homepage) |
| `6b66c10` | Photo stage probe (`scripts/visual-audit/showcase-transitions.mjs`) |
| `fa4862e` | Hero title scales with the viewport; CTA width `25vw - 20px`; full width below 1200 |
| `817247f` | Round 11 results and timings |
| Closing pass (this commit) | Ecosystem panel translucency (rest opacity 0.6, rising to 1 over 0.5 s); Services-only hero text inset at 430, 600 and 820 px (`insetTop`); upward mode for the photo probe (`--reverse`); hero probe nav selector fix; new probes `cta-services-hover.mjs`, `ecosystem-interaction.mjs`, `panel-band.py` |

Probes in `scripts/visual-audit/`: `discover-elements.mjs`, `hero-timeline.mjs` (modes `cold|reload|nav`), `hero-shot.mjs`, `ecosystem-hover.mjs`, `ecosystem-interaction.mjs`, `showcase-transitions.mjs` (`--reverse`), `cta-services-hover.mjs`, `panel-band.py`.

## Section status

| # | Section | Reference (measured) | Local now | Status |
|---|---|---|---|---|
| 1 | Constraints | CSS Modules; GSAP, ScrollTrigger, Lenis kept; no Framer asset or badge | Same | Verified |
| 2 | Hero entrance, cold load and refresh | Photo settles to scale 1 by about 2.1 s; title rises from 663 to 583 px | Photo settles by 1.8 to 2.1 s; title rises from 665 to 585 px (2 px offset) | Verified (timing within 2 px; `hero-timeline.mjs` cold and reload) |
| 2a | Hero client navigation (`/` to `/services`) | First Services frame 116 ms after the click | First Services frame 419 to 435 ms after the click (dev server, three runs) | Timing differs. Dev build only; production not measured (see Open) |
| 2b | Hero title size | Box 920 x 225 at 1920; 680 x 167 at 1440; 600 x 147 at 1280; 560 x 137 at 1200 | 12.85vw (185 px at 1440, glyph box 661 x 141 vs 660 x 140). Box 891 x 220 at 1920; 594 at 1280; 557 at 1200 | Verified at 1440; 1 to 3% box difference at 1920 and 1200 |
| 2c | Hero shade | Overlay rises from 0 to 0.6 with the entrance | Gradient 0.12 to 0.36, constant. The probe reads a different element, so no timeline comparison | Not measured on the timeline |
| 2d | Our Work CTA geometry | Width `25vw - 20px`: 460, 340, 300, 280 at 1920, 1440, 1280, 1200; full content width below 1200 | Matches at 1920, 1440, 1280 and 1200; full width at 1199, 768, 390 and 320 | Verified |
| 2e | Our Work CTA hover | Label and arrow roll; pixels settle at 430 to 530 ms; the Framer "Made in Framer" badge overlays the CTA | Same roll direction and final composition. Pixels settle at about 330 ms (shared `Button`, 380 ms expo-out) | Accepted difference (see below) |
| 2f | Hero text block | Intro 778 to 858 at 1440 | 778 to 857 | Verified |
| 3 | Ecosystem cards (geometry) | Cards 340 x 331 at x 40/380/720/1060, top 1268 | Same at 1440 (headless) | Verified |
| 3a | Ecosystem reveal, enter | Logo visible by 170 ms; panel from about 200 ms, covered by about 500 ms | Logo at 150 ms; panel from 180 ms to about 500 ms; curve within about 30 ms of the reference (two runs) | Verified (timing) |
| 3b | Ecosystem reveal, exit | Panel gone about 150 ms after the pointer leaves | Slides out in 0.15 s with no delay | Verified |
| 3c | Ecosystem translucency | Panel is see-through while it rises; brightness against the photo settles at about 500 ms | Rest opacity 0.6, rising to 1 over 0.5 s after the 0.2 s delay. Brightness matches from about 290 ms: alpha 0.76 at 292 ms (reference 0.76), 0.95 at 412 ms (0.93), 0.99 at 532 ms (1.0) | Verified from about 290 ms. Brightens about 130 ms later than the reference (see below) |
| 3d | Ecosystem keyboard | Cards are not focusable; no keyboard path to the panel | Each card is `tabIndex 0` with a group label; focus shows the panel | Accepted difference (local adds focus) |
| 3e | Ecosystem touch | Tap raises the panel; tap outside lowers it | Same | Verified |
| 3f | Ecosystem rapid pointer | Four quick flicks then a hold: panel up; leaving returns it to rest | Same (up and down, no stuck state) | Verified |
| 3g | Ecosystem rest and settled state | Title, description, icon; settled hover shows logo and `02` | Same, at the same absolute positions | Verified |
| 4 | Showcase stage, nine transitions, downward | Incoming photo tops at 888, 663, 438, 213, 0 px through the transition | 889, 664, 439, 214, 0 px | Verified (1 px) |
| 4a | Showcase stage, nine transitions, upward | Incoming tops at 898, 673, 448, 223, 0 px when approached from below | 899, 674, 449, 224, 0 px | Verified (1 px). Last transition at 100% reads -11 px locally, from the 11 px Services document height at the page end |
| 4b | Stage frame size | 679 x 900 | 680 x 900 | Verified |
| 4c | Stage at 1199 and below | Stage hidden; photos 21 px in from each edge | Same (`d47a2c7`) | Verified |
| 4d | Stage on resize across 1199/1200 | n/a | Resized 1199 to 1200 to 1100 to 1300 to 1199 gives the same heading, CTA and document height as a fresh load at each width; no leftover transforms; no horizontal overflow | Verified |
| 5 | Industries grid | Photos 328 x 421 at x 46/386/726/1066; rows overlap by 9 px; names 30 px in | Same to the pixel (`383f4d8`) | Verified |
| 5a | Industries hover | No visual change | No hover effect | Verified |
| 5b | Industries cursor | `col-resize` on the photo; no link | `auto`; no link | Decision: not copied |
| 5c | Industries overlay strength | Bottom darker on the reference | Gradient 0.6. Photo crops differ | Open |
| 6 | Offices, 1440 and above | Label at y 12836; footer top 13152 | Label 12836; footer top 13163 (11 px) | Verified. Shared 460 px frame kept (see below) |
| 6a | Offices links | Phone numbers plain text; email and directions point at placeholders | `tel:`, `mailto:` (CMS data) and Maps search links | Kept local |
| 7 | Mobile heading offset (tablet and small phone) | Text block sits 15 px lower at 430-599, 26 px at 600-768, 17 px at 820-1199; 4 px at 320-390 | Services-only `insetTop` applies 15, 26 and 17 px. Heading and CTA match at 430-768 and to 1 px at 820-1199. 320-390 is 4 px lower locally | Fixed (4 px band accepted) |
| 8 | Global header | Not measured | Not measured | Open |
| 9 | Console | n/a | Zero errors. Next dev warnings only: lazily loaded Services photos (after a deep scroll) and the homepage featured photo are reported as LCP candidates | Verified (no errors); dev-only warnings accepted |
| 10 | Reduced motion | n/a | Reveal and logo `transition: none` at rest; hover and focus variants included | Partly verified |

## Responsive landmarks

Heading top (`h1` top, px), reference / local, after the closing pass. CTA top is the Our Work link top.

| Width | Heading top | CTA top | Note |
|---|---|---|---|
| 1440 | 583 / 585 | 808 / 808 | Desktop; CTA width 340 / 336 |
| 1199 | 217 / 217 | 391 / 392 | Services `insetTop` band 769-1199 (17 px) |
| 1100 | 217 / 217 | 391 / 392 | |
| 900 | 217 / 217 | 391 / 392 | |
| 820 | 217 / 217 | 391 / 392 | |
| 768 | 226 / 226 | 382 / 382 | Band 600-768 (26 px) |
| 600 | 226 / 226 | 382 / 382 | |
| 500 | 215 / 215 | 393 / 393 | Band 430-599 (15 px) |
| 430 | 215 / 215 | 393 / 393 | |
| 390 | 204 / 200 | 404 / 400 | Accepted: 4 px |
| 320 | 204 / 200 | 404 / 400 | Accepted: 4 px |

Below 1200 the Offices label and footer still differ. Offices label top at 1199: 16047 reference, 16004 local (43 px). At 390: 15993 vs 15948 (45 px). These are open (see below).

Mobile showcase pitch (390 px wide, viewport height 844 px): the reference advances 844 px per service photo, which equals the viewport height. Local advances 900 px, the same as desktop. Across nine photos this is about 500 px. Full-page height at 390: local 19186, reference 16337. Open.

## Tests and checks

- Typecheck (`frontend`, `npx tsc --noEmit -p .`, with `pipefail`): pass after the closing-pass changes.
- Lint (`eslint` on `PageHero.tsx`, `services/page.tsx`, `services-overview.ts`, `ServicesEcosystem.tsx`): pass. CSS is not linted.
- E2E, dev target (`services.spec.ts` and `homepage.spec.ts`, desktop, tablet and mobile, run from the repo root): 28 of 28 pass after the closing-pass changes.
- E2E, production target: 28 of 28 passed in round 11. **Not rerun** after the closing-pass CSS and prop changes. Rerun it after the production build below.
- Console (dev): no errors on `/services` and `/`.

## Production build requirement

The production build reads `BACKEND_URL` at build time (`frontend/next.config.ts` rewrites `/api` and `/uploads`). Without it, the build proxies to `http://localhost:5000`, which is not the test API. The static export also calls the API, so the API must be running during `next build`.

Order for the production E2E target:

1. Start the test API on port 5100 (`bimgrafx_test` only), with the test environment set for `NODE_ENV=production`, `DB_NAME=bimgrafx_test` and `FRONTEND_URL=http://localhost:3100`, then `node dist/server.js` from `backend/`.
2. `NEXT_DIST_DIR=.next-prod BACKEND_URL=http://127.0.0.1:5100 npx next build` from `frontend/`.
3. Stop the API you started, by PID.
4. Run the E2E production target (`E2E_TARGET=production`).

Without step 2 the admin login fails with "Cross-site request blocked" (the proxied origin does not match `FRONTEND_URL`). Test credentials come from the environment and are never written to the repository. `test-results/` is gitignored and must stay uncommitted.

## Accepted minor differences

1. **Framer badge**: the reference overlays "Made in Framer" on the Our Work CTA region. Not copied.
2. **Our Work hover settle**: the reference settles at about 430 to 530 ms, local at about 330 ms (shared `Button`, 380 ms expo-out used site-wide). Kept shared timing. The final rest composition matches.
3. **Ecosystem panel start**: the reference brightens about 130 ms earlier than the local panel's visible edge. Alpha matches from about 290 ms.
4. **Ecosystem keyboard**: reference cards are not focusable. Local cards are focusable groups with a label, so keyboard users can reveal the panel.
5. **Footer top**: 11 px lower locally, from the Services document height. The shared 460 px Offices frame is kept on every page.
6. **Title box**: 1 to 3% smaller at 1920 and 1200; glyph match verified at 1440.
7. **Heading at 320 to 390 px**: 4 px lower locally. Below the 10 px threshold; not changed.
8. **Cursor**: `col-resize` on Industries photos not copied.
9. **Recordings**: 25 fps (Playwright video), so timings are to about 40 ms. 60 fps was not captured; the brief allowed 25 fps.
10. **Dev warnings**: Next dev LCP warnings on Services and homepage images. Dev only; no errors.

## Round 12: completion pass (brief 233d, Services)

Changes:

- **Ecosystem hover** (`ServicesEcosystem.module.css`). Measured per frame on the reference (pointer enter, 60 Hz): the panel starts at 1.1x scale about 367 px below its rest position with 3% white and a 2 px backdrop blur. It rises and becomes opaque on one ease curve (0.31 of the way at 100 ms, 0.6 at 150 ms, opaque by about 500 ms). The bottom caption retracts 70 px down while the panel rises. The top-right icon hides at once. The logo starts showing at about 120 ms and is complete by about 300 ms. The number stays fully opaque. Local now uses the same values. Local against reference (panel Y, caption Y): 66 ms 311 against 309; 116 ms 231 against 223; 200 ms 117 against 105; caption 290 to 360 against 289 to 359.
- **Ecosystem entrance** (`ServicesEcosystem.tsx`). The four cards fade in together with a 12 px rise: 0.45 s power2.out after a 0.1 s delay, once, when the row reaches 90% of the viewport. The reference heading does not animate. Reduced motion shows the cards at once.
- **Mobile and tablet blocks** (`ServiceShowcase.module.css`, below 1200). The 56 px per block came from a fixed 900 px block height. The reference block height is the viewport height at every width below 1200: pitch 844 at 390 x 844, 700 at 390 x 700, 1000 at 390 x 1000, 768 at 768 x 1024 and 768 at 1024 x 768. Local now uses `100vh` with `100svh`. The copy is centred vertically (reference: copy offset 263 px in an 844 px block). The copy column is 20 px padded, so text starts at x 41 and is 308 px wide at 390, as on the reference. Measured: "What We Do" to "Our Edge" is 8816 px locally against 8819 on the reference at 390. The homepage uses the same component and matches (844 px at 390).
- **Mobile type** (reference, measured): 900 to 1199: title 36 / 43.2 px at -1.44 px, summary 16 / 22.4 px at -0.64 px, capabilities 14 / 19.6 px at -0.56 px, both in #e3e3e3. 768 and 390: title 28 / 33.6 px at -1.12 px, summary 15 / 21 px at -0.6 px, capabilities 13 / 18.2 px at -0.52 px, number 16 px in #f0ebe6. The step is between 768 and 900; 800 to 899 was not measured.
- **Tests** (`e2e/tests/services.spec.ts`). Added: the ecosystem panel is translucent and blurred early and opaque with the logo at rest; on a phone each block is one viewport tall with the photo at x 21.

Checked and matched, no change: Industries (all ten image frames and captions at 1440 within 1 px; heading and label within 2 px); desktop footer at 1440 (page height 14561 against 14547 on the reference); Offices links (tel, mailto and Maps search are real destinations); desktop sticky stage (unchanged).

Open, for the owner's decision:

1. **Mobile photos are sticky on the reference.** At 390 the reference photos stay at `top: 0` while the copy scrolls and the next photo rises over them (two photo rectangles overlap at offsets 900 and 1100 px). The brief asks for inline photos below 1200, so local stays inline. Matching the reference would mean a sticky stage below 1200, which changes the shared component.
2. **Footer below 1200.** The reference page ends directly after the Offices block at 390 (page height 16337). It shows no social links, partner logos, service labels or copyright. Local shows the approved footer there, 2300 px tall at 390. Desktop matches. The footer working-tree changes belong to another change and are not part of this pass.
3. **Ecosystem leave timing.** The reference reverse runs on the same curve as the enter (54% after 150 ms, about 96% by 350 ms). The brief quotes about 150 ms. Local follows the measured curve.
4. **Ecosystem rest overlay.** The reference bottom band is a 7.5 px blurred overlay. Local keeps the existing dark gradient, which the brief allows.
5. **Hero.** Heading and subtitle lie within about 6 px (half-scale check). Mean brightness of the photo band differs: 34.3 local against 29.3 on the reference, mainly in the middle sky. Not changed.
6. **Not checked this round:** touch on the ecosystem panel (hover-only is relied on for touch); keyboard focus on a real device; 1280 and 320 widths; the Our Work rolling label on the reference at every width; the 800 to 899 type breakpoint.

## Open

1. **Mobile showcase pitch**: 900 px per photo locally against 844 px (viewport height) on the reference at 390 px. Affects the homepage too, because `ServiceShowcase` is shared, and the nine transitions were verified only at 1440. Not changed in this pass; needs its own mobile transition check.
2. **Offices and footer below 1200**: the Offices label is 43 to 45 px higher locally than the reference at 390 to 1199 px, and the footer follows. Not corrected.
3. **Client navigation timing**: local first frame at 420 to 435 ms on the dev server against 116 ms on the reference. Measure on a production build before deciding.
4. **Hero shade timeline**: not measured (the probe reads a different element).
5. **Industries overlay strength**: photo crops differ; not matched.
6. **Architectural grid lines and global header**: not re-measured this round.
7. **Production E2E**: rerun after the production build with `BACKEND_URL` (see above).
8. **Recordings at 60 fps**: not attempted; 25 fps accepted.
9. **Uncommitted**: `backend/tests/visual-audit/` is untracked, its origin is unconfirmed, and it is left out of every commit.

## Decisions for the owner

- Keep the shared `Button` timing (380 ms) or match the reference settle (about 450 ms) for the Our Work CTA site-wide.
- Keep ecosystem cards keyboard-focusable (local) or match the reference (not focusable).
- Mobile showcase pitch: fixed 900 px (current) or viewport height (reference), which changes the shared pinned stage.
- Offices frame: keep 460 px (current, shared) or adopt the reference's implied 449 px.
- Read More destinations for the six unbuilt services remain text until approved.

## Evidence (outside the repository)

Scratch output is in `/private/tmp/claude-501/s/780756726310/scratchpad/`, not committed:

- `upward/`: `local-up.json`, `ref-up.json` (reverse showcase probe) and `showcase/`: downward `ref.json`, `local.json`.
- `hero/`: `reference-cold`, `local-cold`, `reference-reload`, `local-reload`, `reference-nav`, `local-nav` (plus repeat runs `local-nav2` and `local-nav3`): timelines and summaries.
- `interaction/`: ecosystem keyboard, touch and rapid-pointer band screenshots.
- `cta/`, `cta2/`: Our Work hover frames and diff metrics.
- `ecosystem/`: 25 fps webm of pointer entry and exit, with the panel and logo measurements.
- `resp-matrix.txt`: earlier responsive landmarks (before the closing-pass inset fix; superseded by the table above).

Kept until the final visual audit is approved. Do not delete them before then.
