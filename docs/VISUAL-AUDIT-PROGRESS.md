# Visual audit progress

Living checklist for the reference-to-localhost audit. Reference: https://bimgrafxv2.framer.website/version-2. Local: the audit production build on port 3400 (`frontend/.next-audit`, built against the isolated `bimgrafx_test` database through the test backend on port 5500). Update after each group of tasks.

Statuses: **Pending**, **In progress**, **Corrected**, **Video verified**, **Intentional deviation**, **Blocked**.

"Corrected" means the change is in code and verified by measurement or screenshot. "Video verified" additionally has a recording pair. Code inspection alone never earns either status.

## Methodology

| Item | Status | Evidence / note |
|---|---|---|
| Scroll-delivery offset (about 490 px at 22 s) | Corrected (diagnosed) | Not Lenis configuration. Both sites run Lenis and settle a single 300 px wheel step identically. A sustained 40 px / 80 ms stream settles to exactly 1600 px on both. The difference is input delivery: each Playwright wheel call takes about 125 ms on the reference and about 106 ms locally, so the same timed script reaches different positions. Solo and parallel local recordings agree, so contention is ruled out. |
| `scroll.mjs` comment | Corrected | Now states the delivery finding. |
| Mode A: position-based capture | Pending | Needed before any further scroll-linked correction. Plan: `scripts/visual-audit/position-capture.mjs`, which scrolls to absolute positions, waits for the position to settle, then records rects, transforms, opacity, clip-path and a screenshot. Targets are section-relative (0 to 100 %). |
| Mode B: real-time capture | Pending | Existing `record.mjs` is the tool. Use only for hover, menu, loading and transitions. |
| Lenis configuration (duration 1.1, `smoothWheel`) | Investigated, unchanged | Matches the reference on single-step response. No change without a measured behavioural difference. |
| Side-by-side videos with time and scroll labels | Corrected | `scripts/visual-audit/side-by-side.py` (ffmpeg-full). Before and after: `visual-audit/homepage/desktop/compare-scroll-before.mp4` and `compare-scroll-after.mp4`. |

## Priority 2: Featured Projects reveal (preserved)

| Item | Status | Evidence / note |
|---|---|---|
| Pin length (1500 px) | Video verified | Reference image rect stays at y = 1 and height 899 across the pin. Ours: sticky stage, matches. |
| Easing | Corrected | `power2.inOut` (GSAP's cubic). `power3` is quartic. Clip progress matches the reference to four decimals, forward and reverse. |
| Clip window and crop | Corrected (verified by measurement) | Window inset 25.58 % / 26.73 %, full bleed at 1500 px. |
| Lines on the white around the photo | Corrected | `ArchitecturalGrid` light, first in DOM so the photo paints above it. |
| Authorised fixture photo | Corrected | `visual-audit/fixtures/reference-featured.png`, copied into the test upload folder. Reproducible: `scripts/visual-audit/install-fixture.mjs` (run after each E2E reset). |

## Priority 3: Homepage sections

| Section | Status | Evidence / note |
|---|---|---|
| Loading animation | Pending re-check | Approved earlier. Intro timing corrected in `d096b51`. |
| Hero (crop, wordmark, ticker speed, CTA hover, transition) | Pending | Not re-measured this round. |
| About and statistics (counters, stagger, grid) | Pending | Grid colour changed by the shared token (now darker). Re-verify. |
| Events (tabs, photo, rows) | Pending | |
| Services (sticky images, card hover) | Pending | Dark band (`#121212`). Grid lines present in the reference; ours not re-measured. |
| Process | Corrected (colour and band), layout pending | Was black; the `Section` dark rule overrode the module background. New `brand` tone. Blue `#1b75bb` now matches the reference. Lines `rgb(255 255 255 / 0.2)` match the reference's `rgb(73 145 201)`. Vertical step placement still differs (position-based comparison needed). |
| Team | Corrected (grid removed), layout pending | Reference shows no lines on the white Team section. Ours removed. Card alignment, hover and portrait crop pending. |
| FAQ | Corrected (grid removed), accordion pending | Reference shows no lines. Accordion duration, easing and icon movement pending. |
| Careers | Pending | |
| Latest blogs | Pending | Reference shows lines on the white section. Ours has them (not re-measured). |
| Offices | Pending | |
| Footer | Pending | See Priority 4. |

## Priority 4: Global components

| Item | Status | Evidence / note |
|---|---|---|
| Header over white (grey band) | Pending, partly verified | One frame matched: local header over white shows the same grey band as the reference. Other states not checked. |
| Header over hero, dark, photo, during scroll, menu open/close | Pending | |
| Menu items, boxed plus rotation, roll, flyout | Pending | |
| Footer (entrance, CTA, links, social, offices, back to top) | Pending | |

## Architectural grid (design fidelity)

| Item | Status | Evidence / note |
|---|---|---|
| Horizontal coordinates at 1440 | Matched | Reference 40, 380, 720, 1059, 1399. Ours 40, 380, 720, 1060, 1399 (within 1 px). |
| Light line colour | Corrected | Reference `#e3e3e3` (About) and `#e8e8e8` (Featured) on white. Token now `rgb(10 10 10 / 0.1)` (about 230). Was 6 % black (about 240), too faint. |
| Dark line colour | Corrected | Reference `#232323` on `#121212`. Token `rgb(255 255 255 / 0.07)`. |
| Brand (blue) line colour | Corrected | New `brand` variant and token. |
| Lines on Team and FAQ (white) | Corrected | Removed on the homepage. |
| Lines behind the Featured reveal | Corrected | Added. |
| Grid on other pages (About, Services, Contact, Projects, Insights, Events, Offices) | Pending | The shared light token changed, so these now render darker. Each page needs a measured check against the reference. |
| Continuity across sections (gaps at 3304–5704 reveal, 12418–13015) | Partly addressed | Reveal gap closed. The remaining gap needs a section mapping. |
| Diagnostic overlay for line coordinates | Pending | |

## Priority 5: Inner pages

| Page | Status |
|---|---|
| `/about` | Pending |
| `/services` | Pending |
| `/project-delivery` | Pending |
| `/projects` and `/projects/[slug]` | Pending |
| `/insights` and `/insights/[slug]` | Pending |
| `/events` | Pending |
| `/contact` | Pending |

## Priority 6: Responsive

Viewports 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 390×844, 320×700, and the 1199 / 1200 boundary. Status: **Pending** for all.

## Priority 7: Design consistency

| Item | Status |
|---|---|
| Shared grid tokens | Corrected (see grid section) |
| Process band colour | Corrected |
| Other tokens (button sizes, hover durations, background `#0f0f0f` vs reference `#121212`) | Pending |

## Priority 8: Page transitions and lifecycle

| Item | Status |
|---|---|
| Internal navigation, back and forward, rapid navigation | Pending |
| Scroll restoration, reduced motion, new tabs | Pending |
| Intro does not replay on internal navigation | Pending |
| Lenis, GSAP and ScrollTrigger cleanup | Pending |

## Final verification

| Check | Status |
|---|---|
| Root typecheck | Passes (this round) |
| Frontend lint | Passes (this round) |
| Homepage E2E | Passes 25/25 (this round) |
| Backend unit and integration tests | Pending |
| Full Playwright suite | Pending |
| Responsive pagination tests | Pending |
| Production build with the API running | Pending (audit build passes) |
| Console errors, hydration warnings, LCP and CLS | Pending |
| `docs/FINAL-VISUAL-MOTION-AUDIT.md`, `PUBLIC-MOTION-SPEC.md`, `PUBLIC-ASSETS.md`, `PUBLIC-DESIGN-SYSTEM.md` | Pending |

## Next steps, in order

1. Build Mode A (`position-capture.mjs`) and re-check the Process and Team vertical placement, the About grid and the Services pin with it.
2. Measure the header states and the menu (Priority 4).
3. Measure each remaining homepage section (Priority 3), starting with the Hero and the Services pin.
4. Re-check the grid on every page that uses the shared light token.
5. Inner pages, responsive, transitions, then the final verification and docs.
