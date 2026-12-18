# Services page: visual and motion audit

Status: **partly complete.** Hero geometry, ecosystem reveal timing, the nine photo transitions, Industries geometry, Offices spacing and the 1199 and below photo insets are measured against the reference and corrected. Still open: the items under "Open" at the end, including cold, refresh and back/forward hero timing, the Our Work hover roll, touch and keyboard behaviour on the ecosystem, and recordings at 60 fps.

Reference: `https://bimgrafxv2.framer.website/what-we-offer`. Local: `/services` (noindex until approved).

Measurement setup: headless Chromium, 1440 x 900 viewport with no scrollbar (the reference and local share it). Earlier numbers in this file were taken in a browser with a 15 px scrollbar and are superseded where they differ. Last verification: 2026-12-18.

## Commits this round (on `feature/public-website`, not merged)

| Commit | Change |
|---|---|
| `97cb9a1` | Hero load: photo scale 1.3 to 1 with a 0.13 s delay, gradient shade, title fit |
| `f2b27e0` | Ecosystem reveal timing; logo moved above the panel; reduced-motion covers the hover rules |
| `383f4d8` | Industries photos 421 px on a 412 px pitch; captions 30 px above the photo bottom |
| `6a0a480` | Offices label at the reference position (Services variant only) |
| `d47a2c7` | Inline showcase photos 21 px in from each edge at 1199 and below (shared with homepage) |
| `6b66c10` | Audit probe for the photo stage (`scripts/visual-audit/showcase-transitions.mjs`) |
| `fa4862e` | Hero title scales with the viewport; CTA width `25vw - 20px`; full width below 1200 |

Tools added (in `scripts/visual-audit/`): `discover-elements.mjs`, `hero-timeline.mjs`, `hero-shot.mjs`, `ecosystem-hover.mjs` (element screenshots and video), `showcase-transitions.mjs`.

## Section status

| # | Section | Reference (measured) | Local now | Status |
|---|---|---|---|---|
| 1 | Constraints | CSS Modules; GSAP, ScrollTrigger, Lenis kept; no Framer asset or badge | Same | Verified |
| 2 | Hero entrance (warm, 1440) | Photo scale 1.3 to 1 settles by about 2.2 s; title rises about 80 px | Scale matches the reference within 1 to 2 px from 600 ms on (`hero-timeline.mjs`) | Verified (warm load) |
| 2a | Hero title size | Box 920 x 225 at 1920; 680 x 167 at 1440; 600 x 147 at 1280; 560 x 137 at 1200 | 12.85vw (185 px at 1440, glyph box 661 x 141 vs reference 660 x 140). Box 891 x 220 at 1920 (3% smaller), 594 at 1280, 557 at 1200 | Verified at 1440; residual 1 to 3% at 1920 and 1200 (not glyph-measured there) |
| 2b | Our Work CTA | Right-aligned at the container edge; width `25vw - 20px`: 460, 340, 300, 280 at 1920, 1440, 1280, 1200; full content width below 1200 (1159, 728, 350, 280) | Matches exactly at 1920, 1440, 1280, 1200 (`ctaFluid`); full width at 1199, 768, 390, 320 | Verified (geometry). Hover roll and colour **not re-checked** |
| 2c | Hero text block | Intro 778 to 858 at 1440 | 778 to 857 | Verified |
| 3 | Ecosystem cards (geometry) | Cards 340 x 331 at x 40/380/720/1060, top 1268 | Same at 1440 (headless); earlier 336 px figures came from a scrollbar layout | Verified |
| 3a | Ecosystem reveal, enter | Logo visible by 170 ms; panel from about 200 ms, covered by about 500 ms | Logo at 150 ms (fade 0.1 s); panel from 180 ms to about 500 ms; curve within about 30 ms of the reference (2 runs, cards Design and BIM & GrafX) | Verified (timing). Translucency of the reference panel not matched |
| 3b | Ecosystem reveal, exit | Panel gone about 150 ms after pointer leaves | Slides out in 0.15 s with no delay | Verified |
| 3c | Ecosystem rest and settled state | Title, description, icon; settled hover shows logo and `02` | Same; logo and number at the same absolute positions after the 12 px page offset is removed | Verified |
| 3d | Ecosystem keyboard, touch, rapid movement | Not measured | Focus-visible shows the panel (CSS). Touch tap focus is not checked | Open |
| 4 | Showcase stage, nine transitions | Incoming photo enters at 888 px and pins at 0, linear with scroll, 900 px per transition; outgoing photo stays pinned. Entry offsets 1220 + 900n | Same at 0/25/50/75/100 %: incoming top 889, 664, 439, 214, 0 (reference 888, 663, 438, 213, 0). Entry and pin offsets identical | Verified (downward, at 20 px steps and exact checkpoints). Upward scroll not separately recorded |
| 4a | Stage at 1199 and below | Stage hidden; full-width photos 21 px in from each edge (1157 at 1199, 348 at 390, 278 at 320) | Hidden; photos 1157 px at 21 px inset (fixed `d47a2c7`) | Verified |
| 4b | ScrollTrigger cleanup | n/a | The showcase uses CSS sticky, not ScrollTrigger, so no cleanup applies. Not tested on route change | Not applicable |
| 4c | Homepage ServiceShowcase | Same photo inset | Same (`d47a2c7` is shared) | Verified (inset) |
| 5 | Industries grid | Photos 328 x 421 at x 46/386/726/1066; rows at y 11338, 11750, 12162; each row overlaps the one above by 9 px; names at 11703, 12115, 12527; name box inset 30 px | Same to the pixel (`383f4d8`) | Verified (geometry) |
| 5a | Industries hover | No visual change on hover (pixel-identical before and after) | No hover effect | Verified |
| 5b | Industries cursor and link | Cursor `col-resize` on the photo; no link | Cursor `auto`; no link | Decision: not copied (`col-resize` implies a resize action) |
| 5c | Industries overlay strength | Bottom darker on the reference | Gradient 0.6 unchanged. Photo crops differ, so the overlay could not be matched numerically | Open |
| 6 | Offices | Label `OFFICES` at y 12836; countries at 12836; phone 12950; address columns at 396, 736, 1076 | Label 12836, countries 12836, phone 12950, same columns (`6a0a480`) | Verified (text). Footer top 13163 vs 13152 (11 px) |
| 6a | Offices links | Phone numbers plain text; email and `Get directions` point to `./version-2` and `./` (placeholders) | `tel:`, `mailto:` (CMS data) and Google Maps search URLs built from the address text, opened in a new tab | Kept local (reference has no destinations to copy). Address text and Maps queries match |
| 7 | Architectural grid lines | Hero and ecosystem lines match at 1440 (earlier) | Not re-measured this round | Open |
| 8 | Global header | Not measured | Not measured | Open |
| 9 | Console, hydration | n/a | Zero console errors or warnings on `/services` and `/` at 1440 and 390 (dev server) | Verified |
| 10 | Reduced motion | Not measured | Reveal and logo `transition: none` at rest (browser). Hover-state transitions covered by CSS only | Partly verified |

## Responsive matrix (landmarks, headless 1440-class layouts)

Values are `x, y, width, height` for the first photo of each landmark, measured on both sites after the changes above. `—` means the element is not in that layout.

| Width | H1 (ref / local) | CTA width (ref / local) | Offices label y (ref / local) | Footer top (ref / local) | Overflow |
|---|---|---|---|---|---|
| 1920 | 920 / 891 wide | 460 / 460 | 12837 / 12836 | 13152 / 13163 | 0 |
| 1440 | 680 / 668 wide | 340 / 340 | 12837 / 12836 | 13152 / 13163 | 0 |
| 1280 | 600 / 594 wide | 300 / 300 | 12837 / 12836 | 13152 / 13163 | 0 |
| 1200 | 560 / 557 wide | 280 / 280 | 12837 / 12836 | 13152 / 13163 | 0 |
| 1199 | 1159 / 1159 wide (64 tall) | 1159 / 1159 | 16047 / 16004 (layout differs) | — | 0 |
| 1024 | 984 / 984 wide | 984 / 984 | 16047 / 16004 | — | 0 |
| 768 | 728 / 728 wide | 728 / 728 | 15876 / 15870 | — | 0 |
| 390 | 350 / 350 wide | 350 / 350 | 15993 / 15948 | — | 0 |
| 320 | 280 / 280 wide | 280 / 280 | 16085 / 16006 | — | 0 |

Below 1200 the Offices and footer positions differ by 4 to 45 px (the mobile layouts stack differently). These were not corrected this round. The hero heading top also differs by up to 21 px below 1200 (reference 204 to 226, local 205), and by 6 px at 1440 where the glyph match was verified. The box and glyph measurements differ because the reference tracking is not the same as local's; the glyphs were matched at 1440 only.

## Tests and checks

- Typecheck (`frontend`, `tsc --noEmit`): pass after each code change.
- Lint (`eslint` on the changed files): pass.
- E2E, dev target (`services.spec.ts` and `homepage.spec.ts`, desktop, tablet and mobile): 28 of 28 pass.
- E2E, production target (same specs, `next build` with `BACKEND_URL=http://127.0.0.1:5100`, API running): 28 of 28 pass.
- Production build: pass (the export needs the API running; the build was rerun against it).
- Console (dev, `/services` and `/`, 1440 and 390): zero errors or warnings.
- Not run this round: the full E2E suite, `navigation.spec.ts`, `transitions.spec.ts`, `responsive.spec.ts`.

Build note: the production build reads `BACKEND_URL` at build time (`next.config.ts` rewrites). A build without it proxies `/api` to `localhost:5000` (another backend). The E2E production run failed on the admin login until the frontend was rebuilt with `BACKEND_URL=http://127.0.0.1:5100`.

## Evidence (outside the repository)

Scratch output is in `/private/tmp/claude-501/s/780756726310/scratchpad/`, not committed:

- `ecosystem/vref2/`, `ecosystem/vlocal/`, `ecosystem/after2-local-1/`: 25 fps webm of pointer entry and exit (`marks.tsv`, `frames/`), with `panel.py`, `exitpanel.py` and `logo.py` measurements.
- `ecosystem/vref2-strip.png`, `ecosystem/after2-strip.png`: frame strips for the reveal.
- `ecosystem/rest-compare.png`, `ecosystem/settled-grid.png`: rest and settled comparisons.
- `industries/row1-compare.png`, `industries/ref-rest-vs-hover.png`: Industries comparison and hover test.
- `showcase/ref.json`, `showcase/local.json`: stage probe with checkpoints.
- `resp-matrix.txt`: the responsive landmark output.
- `hero/`: hero timelines and settled screenshots from earlier in the round.

Frame rate: the recordings are 25 fps (Playwright video), so timings are to about 40 ms. The brief asked for 60 fps where supported; 60 fps capture was not attempted this round.

## Open

1. Hero entrance on cold load, refresh, client navigation and back/forward (`hero-timeline.mjs` has the modes; not run).
2. Our Work hover roll, reverse hover and colour (not re-checked).
3. Ecosystem: keyboard focus and touch behaviour; rapid pointer movement; translucency of the reference panel while it rises.
4. Industries overlay strength (photo crops differ; not matched).
5. Offices: footer top is 11 px lower locally (the shared Offices frame is 460 px; the reference implies about 449 px from the same label). A shared-layout decision.
6. Responsive: Offices, footer and hero heading below 1200 differ by 4 to 45 px (not corrected).
7. Architectural grid lines (not re-measured this round).
8. Global header (not measured).
9. Recordings at 60 fps and side-by-side videos committed to the repository (outside git for now).
10. Title size: glyph-level match at 1920 and 1200 (currently box-level, within 1 to 3%).

## Decisions needed (client or owner)

- Offices frame height on Services (460 px local, about 449 px implied by the reference footer).
- Read More destinations for the six unbuilt services (text until approved).
- Whether the reference's `col-resize` cursor on the Industries photos should be copied. Not copied.
- `backend/tests/visual-audit/reference-content.ts` is still uncommitted. Its origin was not confirmed; it is left out of every commit.
