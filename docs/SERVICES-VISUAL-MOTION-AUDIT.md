# Services page: visual and motion audit

Status: **not complete.** Several sections are verified; others are measured in part or not yet measured. The list at the end is the authoritative status.

Reference: `https://bimgrafxv2.framer.website/what-we-offer`. Local: `/services` (noindex until approved). Measured at 1440 px unless noted, with 1425 px content width (scrollbar on both).

Last verification: 2026-12-18. Commit `72c3101` (ecosystem, hero, industries, newsletter). Footer divider and test changes are in the commit that adds this document.

## Section status

| # | Section | Reference behaviour (measured) | Local implementation | Differences now | Files | Status |
|---|---|---|---|---|---|---|
| 1 | Constraints | CSS Modules, GSAP/ScrollTrigger/Lenis kept, no Framer assets or badge | Same | None found | n/a | Verified |
| 2 | Hero, 00:00 to 00:04 | Heading box y 585.1; description 3 lines; CTA `Our Work` x 1048.75, w 336.25; grid lines at 40/376/712/1048/1385; 36% shade | Heading y 585.6; 3 lines; CTA x 1049, w 336; lines match; shade 36% (luminance ratio 0.648 to 0.654 of local) | Entrance timing (cold load, refresh, navigation, back/forward) **not measured** | `services/page.tsx`, `services-overview.ts` (`titleFit`, `introWidth`, `ctaCellWidth`), `PageHero.tsx/.module.css` | Partly verified |
| 2a | CTA label cell | White label cell | Colour checked earlier as off-white (not re-checked) | Colour and `/projects` destination not re-checked | `PageHero.module.css` | Open |
| 3 | Our Ecosystem, four cards | Title 64 px, tracking -1.92 px (ink width 332 px); cards 336 x 331 at x 40/376/713/1049; panel rises with scale, logo box 312 x 66 at (12,132); `01` at 16 px bottom-left | Same geometry as the earlier reference measurements (card 336 x 331 at the four x positions); settled hover checked on a screenshot (white panel, Samyog logo centred, `02` bottom-left) | Heading ink width after the tracking fix **not re-measured**. Keyboard focus and touch **not tested in a browser** | `ServicesEcosystem.tsx/.module.css`, `icon-*.svg` (4 new) | Mostly verified |
| 3a | Brand logos on hover | Logos are not links on the reference | Logos are images in the reveal panel; no links | None (no destinations to verify) | `services-overview.ts` | Verified |
| 3b | Card icons | Four Framer symbol icons, 32 x 32 | Extracted to `public/assets/services/overview/icon-*.svg`; all four load (natural size 32 x 32 on the live page) | Your IDE screenshot showed broken icons; it was an earlier capture. Live page loads them | `public/assets/services/overview/` | Verified |
| 4 | What We Do intro band | Heading and copy | Built | Not measured in this round | `ServiceShowcase.tsx` (user edits, not committed) | Not measured |
| 5 | Ten-service list with stage | Stage slides at 1:1 with scroll; frame order 01 to 10; photo order matched by thumbnail distance (0.1 to 0.4); CAD slide starts near scroll 1269 | Sticky stage frames; the frame at the middle of the viewport is the service in view (checked for service 03 at scroll 3909: `service-03-construction-bim`). No fade or class switch, as on the reference | Ten `Read More` text items (no links, all services unbuilt). Scroll timing matched earlier, not re-measured | `ServiceShowcase.tsx` (user edits, not committed), `services-overview.ts` | Verified (order and mechanism) |
| 6 | Our Edge industries grid | Visible card 324 x 400, 12 px gaps; photo top 11348; caption y 11703 (20 px Inter 500, #f6f6f6) | Card 324 x 400; photo top shifted 7 px (`.grid` margin); heading padding 16 px. Expected caption ~11702 | Captions after the shift **not re-measured**. Hover effects **not measured** (no reference hover found yet) | `IndustriesGrid.module.css` | Partly verified |
| 7 | Architectural grid lines | Outer frame lines at 40/1384; 25/49/73% lines in the footer | Services hero and ecosystem lines match at 1440 | Full systematic check **not repeated** this round | `ArchitecturalGrid` (shared) | Partly verified |
| 8 | Offices | Section top 12692, height 460, label 184 px below section top; contacts; directions | Shared `OfficeLocations`; height 460; label 144 px below section top; `tel:`, `mailto:` and `Get directions` rendered (seen in screenshot) | 40 px spacing difference (global component, decision needed). Directions URLs **not checked against the approved addresses this round** | `shared/OfficeLocations` (global) | Partly verified |
| 9 | Global footer | See `FOOTER-VISUAL-MOTION-AUDIT.md` | | | | See footer doc |
| 10 | Global header | Not re-audited this round | | | | Not measured |
| 11 | Navigation and transitions | Header menu, footer and CTA links | `navigation.spec.ts`: 6 of 6 pass | Cold-load and back/forward curtain timing not measured in this round | | Partly verified |
| 12 | Frame-by-frame recordings | Mode A scroll positions 0/10/25/50/75/90/100% and reverse; Mode B interactions | **Not produced this round** | All recordings and side-by-sides outstanding | `scripts/visual-audit/` | Not done |
| 13 | Responsive, 1920 to 320 | No document overflow expected | Structural probe at all ten widths (script in the scratchpad): 0 px document overflow at each; newsletter inside the CTA band; 4 ecosystem cards; no page errors. Footer heights: 1331 (1920), 1395 (1440, 1280, 1200), 2070 (1199, 1024), 2110 (768), 2218 (480), 2258 (390), 2318 (320) | Pixel comparison at each width **not done** (reference at 1920 and below not captured) | | Structural only |
| 14 | Performance | Local optimised images, LCP priority | Images through `next/image`; stage photos lazy below the fold. Dev-only LCP advisory on `service-03` appears only after the test scrolls into the stage | Decide whether the stage needs `priority` (it is below the fold at load, so no) | `ServiceShowcase.tsx` | Verified (build clean) |
| 15 | Documents | Six `docs/*` files | This file, the footer audit, and the progress round | `PUBLIC-ASSETS.md`, `PUBLIC-MOTION-SPEC.md`, `PUBLIC-DESIGN-SYSTEM.md` updated only where the new assets or timings were added | `docs/` | Partly done |

## Animation timings (local, as built)

| Element | Timing |
|---|---|
| Ecosystem reveal panel | translate from 100% to 0, 0.5 s, `cubic-bezier(0.25, 0.1, 0.25, 1)` |
| Ecosystem logo | opacity 0 to 1, 0.3 s ease, 0.15 s delay |
| Stage frames | sticky, slide over the previous frame at scroll speed (no fade, no scale) |
| Industries | no hover effect built yet (none measured on the reference) |

Reduced motion: the ecosystem reveal and logo transitions are disabled in `ServicesEcosystem.module.css`. Other Services motion was not tested under reduced motion in this round.

## Tests

- `e2e/tests/services.spec.ts`: 3 of 3 pass. The failing test at line 30 was corrected (see below).
- `e2e/tests/navigation.spec.ts`: 6 of 6 pass.
- Full E2E (dev target): 126 passed, 13 skipped (by design: load-more needs pagination fixtures; collapsed navigation is mobile-only), 0 failed.
- Production target: see `docs/VISUAL-AUDIT-PROGRESS.md`, Round 10.

### `services.spec.ts:30` (corrected, not weakened)

The test expected `li[data-index='2']` and the class `stageImageActive`. Commit `acdc7d2` replaced the opacity switch with sticky frames (matching the reference, which has no fade) and removed both. The selector was stale, not a functional regression. The test now checks the behaviour itself: scrolling service 03 to the middle of the viewport makes the photo at the middle of the viewport the `service-03-construction-bim` image (`elementFromPoint`, polled). The assertion is stricter than the old class check, because it tests the visible result.

## Remaining differences and open items

1. Hero entrance timing on cold load, refresh, navigation and back/forward (not measured).
2. CTA label cell colour and `/projects` destination (not re-checked).
3. Ecosystem: heading ink width after the tracking fix; keyboard focus and touch behaviour in a browser.
4. Our Edge: caption positions after the 7 px shift; hover effects (reference hover not yet captured).
5. Offices: 40 px top-spacing difference (shared component; decision needed); directions URLs against the approved addresses.
6. Recordings (Mode A and Mode B) and side-by-side comparisons (section 12).
7. Responsive pixel comparison at 1920, 1440, 1280, 1200, 1199, 1024, 768, 480, 390, 320 (section 13 is structural only).
8. Global header behaviour (section 10).

## Decisions needed (client or owner)

- Offices spacing on Services: keep the shared 144 px, or add a Services-only offset.
- Read More destinations for the six unbuilt services (text until approved). The four CMS services have planned pages (`/services/<slug>`), not built.
- `ServiceShowcase.tsx` and `.module.css` contain uncommitted user edits (sizes attribute and CSS). They are not part of any commit in this round.
