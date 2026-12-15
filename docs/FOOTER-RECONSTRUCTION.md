# Header, menu and footer reconstruction

Reference: https://bimgrafxv2.framer.website/version-2 (Framer). Local: `next dev` on `localhost:3000`.
Scope: header, menu flyout, footer, shared grid geometry and the global CTA button. The homepage intro is unchanged.

Method: both sites were captured at the same viewport and scroll position. Element rectangles were read from the DOM (reference: `getBoundingClientRect` in document coordinates; footer origin = the dark footer band). Positions below are relative to the footer top (footer top = 0) unless stated.

## Inventory

Status key: **matches** (within 1 px at 1440), **corrected** (changed this round), **missing** (not on localhost before), **approved omission**, **needs client confirmation**, **remaining** (differs, not yet fixed).

| # | Element (reference) | Reference | Status after this round |
| --- | --- | --- | --- |
| H1 | Header bar | 56 px, fixed, `rgba(0,0,0,0.4)` | matches |
| H2 | Logo (`bimgrafx-logo-header.png`) | 124 x 29 at x 41, y 19 | matches (local x 40: 1 px) |
| H3 | Caption "10th Year of BimgrafX" | Inter 14/500, x 653 | matches |
| H4 | Menu label | Inter 14/500, x 1341 | matches (local 1342) |
| H5 | Menu icon | Boxed plus, 16.5 px square, plus at 12 | **corrected** (was a 12 px plain plus, no box) |
| H6 | Menu icon when open | Plus turns to a cross, box stays | **corrected** (rotates -45 deg; box fixed) |
| M1 | Panel | 613 x 360, bg `rgb(15,15,15)`, at x 786, y 54 | matches width/height; top is 2 px low (local y 56) — **remaining** |
| M2 | Link columns | Inter 15/500 -0.45 px; columns at x 810 and 1010; rows 26 px | matches; first row corrected from 44 px to 25 px below the panel top |
| M3 | Email (`connect@bimgrafx.org`) | Inter 20/500 at panel y 251 | **missing** — CMS `contactEmail` is empty. Needs client confirmation of the contact details. Spacing is pre-set for when it arrives |
| M4 | Phone (`+(91) 40 2970 9867`) | Inter 16/500, grey | **missing** — CMS `contactPhone` is empty; needs confirmation |
| M5 | Social icons (5, 16 px) | YouTube, LinkedIn, Instagram, Facebook, WhatsApp; panel y 320 | **corrected** (the artwork is now the reference glyphs; the row shows only when the CMS has links, so no URL is invented). Facebook glyph needs confirmation (see below) |
| M6 | Photo (`menu-photo.webp`) | 200 x 312 at (389, 24) in the panel | matches |
| M7 | Photo caption "© 2014 - 2026" | Inter 14/500, over the photo | **missing** — the year range includes a founding date; needs client confirmation |
| O1 | Office section label "OFFICES" | Poppins 14/500 uppercase at x 61; 6 x 6 `#bfbfbf` square at x 49 | **corrected** (square added; the label was a plain word) |
| O2 | Office columns | 4 columns on the 340 px page grid (cells at 40, 380, 720, 1060) | **corrected** (was 3 columns) |
| O3 | Icons (36 px) | India, UAE and USA icons at x 396 / 736 / 1076 | **corrected** (USA icon was stretched to 54 px by a global `img { height: auto }`; fixed) |
| O4 | Office titles | Poppins 32/500, -1.28 px, at x 442 | **corrected** (was 40 px, 600) |
| O5 | Address, phone, email | Poppins 14/500; phone h4; 18 px gaps | **corrected** (was Inter 16); margins now apply (global reset was overriding them) |
| O6 | "Get directions" | Inter 16/600 with an 18 px arrow at x 504 | **corrected** (was missing). Links to a map search for the approved address; **needs client confirmation** (the reference points to its home page) |
| O7 | Office rows vertical positions | Label -317, icon -316, title -319, address -261, phone -204, email -167, directions -129 | matches (after the final padding change to 110 px) |
| C1 | CTA heading | Poppins 64/600, -1.92 px, box 438 x 217 at (32,147); wraps to 3 lines | **corrected** (was one line). At 1920 the reference wraps to 2 lines; matched with a 1600 px rule (128 px tall, 700 px wide). The 700 px width is my estimate that gives the same two-line wrap; the reference's exact width was not measured |
| C2 | CTA button | White, 280 x 52 at (32, 416); label cell 224 (text at x 52, colour `#0a0a0a`), 4 px gap, arrow cell 52 | **corrected** (new `footer` tone on the shared `Button`) |
| C3 | Newsletter (label, input, Subscribe, privacy line) | at x 746 to 1400, y 346 to 448 | **approved omission** (no backend). Its space is kept empty |
| N1 | Nav headings Explore / Our Edge / Follow | Inter 16/400, `rgba(255,255,255,0.5)`, y 659, x 32 / 376 / 722 | matches |
| N2 | Nav links (Explore) | Inter 16/400, white, 27.2 px pitch, first at y 698 | matches (labels and routes are the site's own; the reference uses "./" for all) |
| N3 | Our Edge items (9) | Inter 16/400, white | matches (was grey) |
| N4 | Follow list | Instagram, LinkedIn, YouTube, Facebook, as text; 27.2 px pitch | **corrected** (was icons; now text, linked only when the CMS has a URL). Reference URLs are not copied |
| N5 | Back to top | 48 px square with a 1 px 25% white border; arrow 18 px; label at x 1129 | matches (local 1128) |
| N6 | Column dividers | Vertical lines at 25%, 49%, 73% of page width (360, 706, 1050 at 1440; 480, 941, 1402 at 1920). Not on the outer edges | **corrected** (were drawn on the outer edges and over the CTA) |
| B1 | Brand strip | `#eeeeee`, 156 px tall; logos 288 x 76 at y 1120; x 66 / 406 / 746 / 1086 | matches at 1440 |
| B2 | Services row | Inter 16/400 `rgba(255,255,255,0.5)`, y 1263; centred in the cells | **corrected** (was 14 px, above the strip) |
| B3 | Legal row | Copyright, Privacy Policy, Terms of use; y 1342; centred in cells 1 to 3 | matches layout. Copyright text needs confirmation (see below) |
| B4 | "Designed by @ Web Anatomy" | Right cell | **approved omission** (kept as earlier decision); cell left empty |
| B5 | Privacy Policy / Terms of use | Links in the reference | **remaining**: shown as text, since legal pages are not approved |
| B6 | Framer "Made in Framer" badge | Platform element | intentional omission (not client content) |
| G1 | Footer height | 1394 | matches (1440, 1280 and 1920: 1394, 1394 and 1330 in the reference; local 1394, 1394 and 1330) |
| G2 | Grid geometry | Lines at 25 / 49 / 73% of the page width | matches at 1440 and 1920; 1280 not measured |

## Measurements at 1440 (footer top = 0)

| Element | Framer | Previous localhost | Corrected localhost | Remaining difference |
| --- | --- | --- | --- | --- |
| Footer height | 1394 | 1168 | 1394 | 0 |
| CTA heading box | x 32, y 147, 438 x 217 | one line, wider than 438 | x 32, y 147, 438 x 217 | 0 |
| CTA button | x 32, y 416, 280 x 52 | #f6f6f6 shared style | x 32, y 416, 280 x 52, white, 224 + 4 + 52 | 0 |
| Nav headings | y 659; x 32 / 376 / 722 | y 659; x 65 / 405 / 745 | y 659; x 32 / 376 / 722 | 0 |
| First nav link | y 698 | y 677 (heading margin ignored) | y 698 | 0 |
| Last Our Edge item | y 916 | y 895 | y 916 | 0 |
| Back to top label | x 1129, y 673 | x 1128, y 673 | x 1128, y 673 | 1 px (x) |
| Brand strip | y 1080, 156 tall | 172 tall | y 1080, 156 tall | 0 |
| Brand logos | 288 x 76; x 66 / 406 / 746 / 1086; y 1120 | 285 x 76 at x 40 / 386 / 732 / 1078 | 288 x 76; x 66 / 406 / 746 / 1086; y 1120 | 0 |
| Services row | y 1263; centres 188 / 533 / 878 / 1237 | 14 px; inside nav band | y 1263; same centres; 16 px | 0 |
| Legal row | y 1342 | 1322 region | y 1342 | 0 |
| Office label | x 61 (text), y -317, square at x 49 | no label | x 61 (text), y -317, square at x 49 | 0 |
| Office title (India) | x 442, Poppins 32/500, y -319 | 40 px, 600 | x 442, Poppins 32/500, y -319 | 0 |
| Office icon | 36 x 36 at x 396, y -316 | 36 x 54 (USA) | 36 x 36 | 0 |
| Office contact lines | Poppins 14/500 | Inter 16 | Poppins 14/500 | 0 |

Header and menu at 1440 (page coordinates):

| Element | Framer | Previous | Corrected | Remaining |
| --- | --- | --- | --- | --- |
| Header height and background | 56, `rgba(0,0,0,0.4)`, fixed | 56, same | same | 0 |
| Logo | 124 x 29 at (41, 19) | 124 x 29 at (40, 19) | same | 1 px |
| Caption | x 653 | x 653 | same | 0 |
| Menu label | x 1341, Inter 14/500 | x 1342 | same | 1 px |
| Menu icon | 16.5 px box at x 1383 to 1400, y 25 to 42 | 12 px plain plus at the right edge | 24 px SVG, box at x 1384 to 1400, y 25 to 42 | 1 px |
| Panel | x 786, y 54, 613 x 360 | x 787, y 56, 613 x 360 | x 787, y 56, 613 x 360 | 1 px x, 2 px y |
| First link (Home) | box y 25 below the panel top, x 24 | box y 44 below the top | box y 26 below the top, x 24 | 1 px |
| Photo | (389, 24) in the panel, 200 x 312 | same | same | 0 |
| Contact block, social row, photo caption | present | absent | absent (CMS empty; see approvals) | content |

## Responsive status

- 1440 and 1920: measured against the reference (above).
- 1280: the grid geometry is the same formula; the reference nav heading sits 10 px lower at 1280 than at 1440, and the CTA button 16 px lower. **Not corrected**: two widths are measured, so a breakpoint would be a guess.
- 768 and 390: the reference's footer could not be isolated (its other dark sections confuse the footer detection), so no numeric comparison was made. Visual check only: the office section stacks with the label first, the nav stacks, and the brand strip shows 2 logos per row at 390. **Not verified against the reference.**
- Below 1200 px the footer grid lines are hidden, and the page-grid lines of the office section still show.

## Needs client confirmation (not invented)

1. Menu contact: email (`connect@bimgrafx.org` in the reference) and phone (`+(91) 40 2970 9867`). The CMS fields are empty, so the block stays hidden.
2. Social links. The CMS has none, so the menu row and the footer Follow links are unlinked. The reference's URLs are generic (YouTube and Facebook point to behance.net), so none are copied.
3. Facebook glyph: the reference's fourth menu icon (symbol `1426455308`) is a plain ring with a dot, not the Facebook "f". It is saved as `icons/social/facebook.svg` as the reference draws it.
4. Photo caption "© 2014 - 2026" (the first year is a founding date).
5. Copyright holder: the reference reads "© 2026 BimgrafX.India"; localhost reads "Bimgrafx" (`footerCopy.copyrightHolder`).
6. "Get directions": the reference links to its home page. Localhost opens a map search for the approved office address until the client gives map links.
7. The approved asset-reuse condition in `docs/PUBLIC-ASSETS.md` still applies to every logo and icon.

## Approved omissions

- Newsletter form (no backend). Its space is kept empty so the CTA composition holds.
- "Designed by @ Web Anatomy" credit (earlier decision). Its cell is left empty.
- Framer's "Made in Framer" badge (platform element).

## Remaining differences

- Menu panel top is 2 px lower than the reference; the menu label and icon are within 1 px.
- Menu roll animation: the reference renders each link twice (a roll effect). Localhost shows one copy. Hover animation not compared.
- Brand strip at 1920: the reference's logo row is inset 88 px at each side (logo centres 306 / 738 / 1177 / 1615). Localhost centres the logos in 25% columns of a 40 px inset (centres 270 / 730 / 1190 / 1650). Up to 45 px apart.
- 1280 footer nav and CTA offsets (above).
- Privacy Policy and Terms of use are text, not links (no pages approved).
- Mobile (768 and 390) footer and office comparison is visual only.
- Hover states on footer links and the back-to-top square were not compared.
- Office section top (the reference's white area above the offices is not part of this round; homepage sections are out of scope).

## Files changed

- `frontend/src/components/website/layout/Footer/Footer.tsx` and `Footer.module.css`
- `frontend/src/components/website/layout/SiteMenu/SiteMenu.tsx` and `SiteMenu.module.css`
- `frontend/src/components/website/shared/ArchitecturalGrid/ArchitecturalGrid.tsx` and `.module.css` (footer columns variant)
- `frontend/src/components/website/shared/Button/Button.tsx` and `.module.css` (footer tone)
- `frontend/src/components/website/shared/OfficeLocations/OfficeLocations.tsx` and `.module.css`
- `frontend/src/content/website/social-icons.ts` (LinkedIn glyph, footer Follow list)
- `frontend/src/styles/website/tokens.css` (footer divider colour)
- `frontend/public/assets/icons/social/*.svg` (reference glyphs; LinkedIn added; Facebook corrected)
- `frontend/public/assets/icons/menu-toggle.svg` (removed; replaced by the inline boxed plus)
- `docs/PUBLIC-ASSETS.md`, `docs/FOOTER-RECONSTRUCTION.md`

## Checks run

- `npm run typecheck` (frontend): passed.
- `npm run lint` (frontend): passed.
- `NEXT_DIST_DIR=.next-build npm run build` (frontend): completed; route table printed.
- `npm run test:e2e` (root): 40 passed, 1 skipped (the skip predates this change).

## Round 2 corrections (2026-12-15)

Changed:

- Menu flyout starts 54px below the header top (reference). Checked at 320, 390, 768, 1024, 1280, 1440 and 1920: no page overflow, no console errors.
- Menu content rolls in from the right: about 240px, 600ms, standard ease-out; the close runs the same way back and then hides. Opacity stays at 1 (the reference does not fade). Measured by sampling the reference's link positions per frame at 1440.
- Footer brand strip: capped at 1744px and centred, so it has an 88px inset at 1920; each logo box is its column less 52px. Matches the reference exactly at 1440 and 1920 (x 114–498, 550–934, 986–1370, 1422–1806 at 1920).
- Footer navigation padding: 70px top and 139px bottom from 1200px. Heading 666 and services 1264 match the reference at 1200 and 1280.

Remaining differences:

- Menu roll: the reference's panel edge moves a few pixels during the roll, which is not reproduced. The mobile distance (same 240px) has not been compared with a mobile reference.
- Footer brand strip at 1280: the reference strip is 1232px wide (24px inset); the local strip is 40px inset, the same as the header logo, which matches the reference at 1280. This is a global padding question and has not been changed.
- Footer navigation heading at 1440: reference 670, local 666 (4px). Services and legal rows match.
- Contact email and phone were filled in the local development database (`connect@bimgrafx.org`, `+91 40 2970 9867`). They need the client's confirmation before launch.
