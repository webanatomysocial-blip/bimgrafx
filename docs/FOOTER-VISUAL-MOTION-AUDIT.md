# Global footer: visual and motion audit

Status: **not complete.** The footer structure, dividers and newsletter state are verified at 1440 px. Responsive pixel comparison, hover measurements and the copyright and legal decisions are open.

Reference: `https://bimgrafxv2.framer.website/what-we-offer` (footer at the bottom of the page). Local: the footer rendered on `/services` and `/about` (the footer is global). Measured at 1440 px, 1425 px content width (scrollbar on both). Screenshots compared at the bottom of the page (both at the same scroll).

Last verification: 2026-12-18.

## Section status

| # | Part | Reference behaviour (measured) | Local implementation | Differences now | Files | Status |
|---|---|---|---|---|---|---|
| 1 | CTA band | Height 596; heading box 438 x 217; button top 416 | Height 596 (probe); heading and `Get in Touch` button match the earlier measurements | None measured this round | `Footer.tsx`, `Footer.module.css` | Verified (earlier) |
| 2 | Back to top | Boxed icon 48 x 48 with a 1 px white 25% border; label 14 px gap; reference label x 808 (earlier note) | Same structure at x 738 (box) with label at x 800 | Reference x 808 recorded earlier; not re-checked against the box edge this round. Hover terracotta fill **not measured** | `BackToTop.tsx`, `Footer.module.css` | Partly verified |
| 3 | Newsletter | Reference has a sign-up form (not built, approved) | Shown **disabled**: label "Email address", disabled email field with placeholder `you@company.com`, disabled "Subscribe" button, and the note "Newsletter sign-up is not available yet." Block sits at x 738, y 13395 (page), inside the CTA band | Intentionally not functional. Visual style of the reference form was not copied (no reference form was captured) | `Footer.tsx`, `Footer.module.css` (`.newsletter*`) | Built, unavailable by design |
| 4 | Navigation columns | Four columns: Explore, Our Edge, Disciplines, Follow. Dividers at x 355, 697, 1039; each runs from 103 to 433, 367 and 287 (pixel-measured) | Same labels and link lists (five, nine, seven and four items; the reference's text rows match). Dividers now per column at x 355, 697, 1039, ending at 433, 367 and 287 (pixel-matched after the fix) | Label text sits about 5 px lower locally (label top 174 against 169; item pitch matches at 27 px). Nav text offset **open** | `Footer.tsx` (grid no longer draws full-height lines), `Footer.module.css` | Dividers verified; text offset open |
| 5 | Top and legal rules | Nav top rule at y 101 and x 0 to 1251; rule above the legal row at y 821, x 0 to 1251, #313131 | Top rule at y 101, x 0 to 1251 (pixel-matched). Legal rule at y 821, x 0 to 1251, #313131 (pixel-matched) | Width at 1920 **not measured** | `Footer.module.css` | Verified at 1440 |
| 6 | Brand strip | Light band, four logo boxes (BimgrafX, Samyog, AEC Śāstra, inovaech) | Same four logos (originals from `public/assets/brand`); visible on `/about` footer screenshot | Strip moves with the footer top, which is 7 px lower than the reference (row 10) | `brands.ts`, `Footer.module.css` | Verified (layout), offset open |
| 7 | Services row | Four service labels, centred in cells | Same labels; centres from the earlier note 186/527/869/1224 (reference) against 186/527/869/1237 (local) | Fourth cell centre about 13 px right | `Footer.module.css` | Partly verified |
| 8 | Legal row | `© 2026 BimgrafX.India`; "Designed by @Web Anatomy" at right; legal links | `© 2026 Bimgrafx` (brand wording pending confirmation); no "Designed by" credit (approved omission); `Privacy Policy` and `Terms of use` shown as text, not links | Copyright wording (decision). Credit omitted (decision). Legal targets not built | `Footer.tsx`, `section-copy.ts` | Decisions needed |
| 9 | Hover and focus | Nav links underline on hover without roll; boxed icon turns terracotta | Footer link underline on hover verified by `navigation.spec.ts` (passes). Back to top hover **not measured** | Back to top hover and focus **not checked in a browser this round** | `Footer.module.css` | Partly verified |
| 10 | Page position | Footer top 13153, height 1394 to 1395; page height 14547 | Footer top 13160 (+7); height 1395; page height 14555 (+8) | 7 to 8 px lower locally. Cause not traced to a single element; the industries heading and grid changes above it (+7 and +8 px) are the likely source | upstream sections | Open |
| 11 | Stacked layout (below 1200) | Not measured | Footer heights: 2070 (1199 and 1024), 2110 (768), 2218 (480), 2258 (390), 2318 (320). No horizontal overflow at any width | Pixel comparison **not done** | `Footer.module.css` | Structural only |
| 12 | Framer badge | Excluded by brief | Not present | None | n/a | Verified |

## Responsive (structural probe, 10 widths)

Run with a read-only Playwright script on `/services` (local dev server). Document overflow 0 px at every width. The probe's "overflow" entries are the header's off-canvas menu panel, hidden by design.

| Width | Footer height | Newsletter bottom inside CTA (px from CTA top / CTA height) |
|---|---|---|
| 1920 | 1331 | 345 / 532 |
| 1440 | 1395 | 345 / 596 |
| 1280 | 1395 | 345 / 596 |
| 1200 | 1395 | 345 / 596 |
| 1199 | 2070 | 454 / 514 |
| 1024 | 2070 | 454 / 514 |
| 768 | 2110 | 494 / 554 |
| 480 | 2218 | 494 / 554 |
| 390 | 2258 | 534 / 594 |
| 320 | 2318 | 594 / 654 |

The newsletter block is inside the CTA at every width. The 1920 footer is shorter because the wide-screen rule (1600 px and up) gives a two-line heading and a shorter CTA, as on the reference.

## Dividers: how they were measured

The reference's footer rules and dividers are not in the DOM as borders, gradients or SVG lines (checked on the live page). They were measured from a screenshot by exact pixel colour (#313131 = 49,49,49). Results at 1440: the top and legal rules end at x 1251; the column dividers are at x 355, 697 and 1039, ending at y 433, 367 and 287 (starting at 103). The lengths are fixed values because the reference's column heights do not match its text heights.

## Tests

- `navigation.spec.ts`: the footer About link and the footer underline on hover pass.
- Full E2E (dev target): 126 passed, 0 failed.
- Production target: see `docs/VISUAL-AUDIT-PROGRESS.md`, Round 10.

## Open items (footer)

1. Nav text offset (about 5 px) and the page offset (7 px at the footer top, 8 px in page height).
2. Copyright wording: `BimgrafX.India` (reference) or `Bimgrafx` (local). Decision needed.
3. "Designed by @Web Anatomy" credit and its URL: omitted (approved). Decision needed if it should be added.
4. Privacy Policy and Terms links: targets not built; shown as text.
5. Back to top hover and focus, measured in a browser.
6. Rule and divider widths at 1920 (not measured).
7. Pixel comparison at each responsive width.

## Decisions needed

- Copyright wording (see item 2).
- The credit line and its URL (see item 3).
- Privacy Policy and Terms targets, once the pages exist.
- Whether the newsletter should show its explicit "not available yet" note, or stay empty (currently: note shown, per the brief).
