# Global components: reference measurements and decisions

Source: the Framer reference (https://bimgrafxv2.framer.website/version-2), inspected in headless Chromium on 2026-12-15 with a 15px scrollbar. Measurements are CSS pixels, with positions taken from `getBoundingClientRect` at the viewport width stated. Screenshots are in `.playwright-mcp/reference/global/` (local only, git-ignored).

Scope: the fixed header, the Menu panel, the footer, and the button and link treatments. Homepage sections and inner pages were not built.

## 1. Header

| Width | Header height | Logo (image) | Badge "10th Year of BimgrafX" | Menu label | Menu icon |
| --- | --- | --- | --- | --- | --- |
| 1920 | 56 | x 41, y 19, 124 x 29 | centred, 14px, weight 500, tracking -0.04em | 14px, 500 | 16 px square, right edge at the container edge |
| 1440 | 56 | x 41, 124 x 29 | centred | 14px | same |
| 1280 | 56 | x 41, 124 x 29 | centred | 14px | same |
| 1200 | 56 | x 41, 124 x 29 | centred | 14px | same |
| 1100 | 56 | not measured | **not rendered** | not measured | not measured |
| 1024 | 56 | x 21, 124 x 29 | **not rendered** | 14px | same |
| 768 | 56 | x 21, 124 x 29 | not rendered | 13px | same |
| 390 | 56 | x 21, 124 x 29 | not rendered | 13px | same |
| 320 | 56 | x 21, 124 x 29 | not rendered | not measured | not measured |

- The header is `position: fixed` at the top of the page. The background is `rgba(0, 0, 0, 0.4)` at every width and does not change on scroll. Over white content it reads as mid grey.
- The reference has two header variants in the DOM. One is off screen (y -53) and the other shows, switching at scroll positions between 700 and 900px. Both look the same. **Hide-on-scroll is not present**, so none was built.
- Padding: 40px at desktop widths, 20px below 1200px (matches the page padding token).
- The logo is an image. It is now the original PNG from the reference (`/assets/brand/bimgrafx-logo-header.png`, 260 x 61, shown at 124 x 29). See `docs/PUBLIC-ASSETS.md`.
- The badge's threshold lies between 1100px and 1200px. The exact value was not measured. We use 1200px, the desktop breakpoint.

## 2. Menu panel

The reference's "Menu" is a flyout panel under the header on the right. It is **not** a full-screen overlay, and it has no nested submenus. The "dropdown" in the brief is this panel.

| Property | Desktop (1440) | Mobile (390) |
| --- | --- | --- |
| Panel | x 771, y 54, 613 x 360 | x 114, y 53, 240 x 490 |
| Background | `#0f0f0f` (our `surface-dark`) | same |
| Layout | Two link columns (7 and 5 items) and a photo at the right, 200 x 312 | One column of 12 items, then the contact block |
| Link type | Inter 15px, 500, tracking -0.03em, line height 18px | same |
| Row pitch | 26px | 26px |
| First row | text top 100 (panel top + 46) | text top 99 (panel top + 46) |
| Column x | 795 and 995 (24px inset, then 200px) | 138 (24px inset) |
| Email | Inter 20px, 500, line height 26px, white. Shown with CMS data. Without it the row keeps its height and stays empty. | same |
| Phone | Inter 16px, 500, grey `#757575`. Shown only with CMS data. | same |
| Social | Five white 16px glyphs (YouTube, LinkedIn, Instagram, Facebook, WhatsApp), 24px pitch. Always shown. A glyph is a link only when the CMS holds its URL. No hover change, as in the reference. | same |
| Copyright in photo | "© 2014 - 2026" | not shown. Local caption is "© 2026 BimgrafX.India", provisional (§14) |

Open and close behaviour:
- The reference's button shows a plus sign in a square when closed and a cross in a square when open.
- Opening with a real click was confirmed. Closing by a second click on the button is intercepted by an overlay element in the reference, so it was not re-checked.
- A synthetic Escape event did **not** close the reference panel. A real key press was not tested. A synthetic press outside it did close it.
- **Transition timing is measured** (Round 6, §14). The panel open and close are 600ms with fitted curves; the toggle, link roll and email hover are fitted too.

### Menu items

Desktop order and mobile order differ in the reference, so both are kept in `navigation.ts`.

| Label | Reference href | Route used in the build |
| --- | --- | --- |
| Home | `./` | `/` |
| Who we are | `./about` | `/about` |
| What we offer | `./what-we-offer` | `/what-we-offer` |
| Project Delivery | `./project-delivery` | **text only** (no approved route) |
| Portfolio | `./projects` | `/portfolio` (the approved plan's assumption; the reference uses `/projects`) |
| Events | `./events` | `/inner-events-page` (approved in the route plan; the reference uses `./events`) |
| Contact | `./contact` | `/contact` |
| Blogs | `./blog` | `/blog` |
| Careers | none | **text only** |
| Design | none | **text only** |
| Academy | none | **text only** |
| Automation | none | **text only** |

Items marked "text only" render as plain text, not links, so no route is invented. The client should confirm routes for these items.

## 3. Hover and focus

- **Menu link hover:** the label rolls up and an identical copy takes its place (a text roll). The colour stays white. This matches the existing `AnimatedLink`. Round 5 measured about 300ms and about 20px of travel.
- **CTA hover** ("Start a Project"): the label rolls up 56px over about 450ms (round 5). Round 7 replaced this with the split roll (380ms, reverses on leave); see §15. Background, label colour and arrow do not change. An earlier round recorded this as static; that was wrong, because it measured the colour and arrow only.
- **Focus-visible:** not inspected in the reference. The site-wide focus ring (2px primary, 3px offset) is used.

## 4. Footer (1440px only)

The reference's mobile footer was not present in the DOM at 390px. At 390px the only nearby text is "Follow us on Instagram", inside the offices block. Mobile footer layout is therefore **our own decision** (single column, see section 6), not a measured copy.

At 1440:

| Element | Measurement |
| --- | --- |
| Headline | "Open to new projects and collaboration." Poppins 64px, 600, line height 64px, tracking -0.03em, white |
| Column grid | Four columns of 336px, with 1px dividers at x 40, 376, 712, 1048 and 1384 (colour `#e3e3e3`) |
| Column labels | Inter 16px, 400, white at 50% |
| Column links | Inter 16px, 400, white, line height 19.2px |
| Service row | Four items, Inter 16px, 400, white at 50%: "BIM Services & Visualization", "Design & PMC", "Academy", "Automation" |
| Back to top | Square box (48px) with an up arrow, then "Back to top" in Inter 16px, white |
| Client-logo strip | Light grey band with four client logos. **Not built** (no assets). |
| Bottom bar | "© 2026 BimgrafX.India", "Privacy Policy", "Terms of use", "Designed by …". See section 6 for what is left out. |
| Newsletter | "Subscribe" in Geist 15px. **Not built**, as approved. |

Background: `#0f0f0f`, our `surface-dark`.

## 5. Buttons

The reference has one button style: a light CTA ("Start a Project") with an arrow block.

- Background `#f6f6f6` (`--bgx-color-button`).
- Label Inter 16px, 600, tracking -0.03em, colour `#222a35`.
- Height 52px. Padding 20px at the left. The arrow block is square, 52px wide, with the arrow centred.
- Placed at x 1090, y 808 on the hero at 1440.

The Button component supports only this style. It is used by the hero ("Start a Project") and the footer ("Get in Touch"). The arrow is the original reference vector (`public/assets/icons/cta-arrow.svg`, stroke `#222a35`). Hover is static (measured). Label block: the reference label box is 239px wide for "Start a Project" (text 199px plus 20px padding), which is the sum of the text and padding in ours. The reference fixes this width; ours is auto. Not changed, because other labels are not measured.

## 6. Decisions and deviations from the reference

1. **Fixed header, not sticky.** The reference is fixed over the hero. No hide-on-scroll, and no transparent-to-solid change, because neither appears in the reference.
2. **Menu panel is a disclosure, not a modal.** The reference panel is a flyout. Scroll is not locked, so no Lenis pause is needed. Escape and a press outside close it. Focus returns to the button after Escape. Tabbing out closes it. A click on plain panel text keeps it open.
3. **Items without a route are text.** See section 2.
4. **Contact and social values come from CMS settings** (`contactEmail`, `contactPhone`, `socialLinks`), using the existing cached `getSettings()`. A failed read returns null, so the layout still renders and the values are left out. Nothing is hardcoded. In the current database these settings are empty, so the contact block and the Follow column do not show. The populated path was **not verified in the browser** and should be checked once the client supplies values.
5. **Social links use icons where the reference has a glyph** (Instagram, YouTube, Facebook, WhatsApp; exported from the reference sprite). Other links (X, or any platform without a glyph) show their CMS label as text. The menu shows all five glyphs, LinkedIn included, whether or not the CMS has a URL (§14). No account URLs are invented, and a link without a URL is not rendered.
6. **Header badge** "10th Year of BimgrafX" is shown from 1200px, as in the reference. It is provisional. The "10 years" claim conflicts with "since 1997" (see REFERENCE-CAPTURE.md §5).
7. **Copyright line** reads "© {year} Bimgrafx", the approved brand name. The reference reads "BimgrafX.India", which we did not copy.
8. **Legal links** ("Privacy Policy", "Terms of use") are not built. No pages exist, and the reference's targets were not confirmed.
9. **"Designed by" credit** is not copied (as approved earlier).
10. **Newsletter** is not built (no backend, as approved).
11. **Client logos** appear in the hero as a ticker. Verified on the reference: 20px/s to the left, linear, no hover pause, seamless loop (the set is 786px). Box sizes and fits are measured per logo (WME 79x43, TATA 76x38 cover, Woods Bagot 105x49, DLR Group 124x43, Al Arabia 86x48, Egis 76x40 cover). The "80+" count stays out until the client confirms it.
12. **Photo in the menu** is the reference image at its original 2400 x 1600 (`/assets/navigation/menu-photo.webp`), cropped to 200 x 312. The caption is "© 2026 BimgrafX.India", not the reference's "© 2014 - 2026". The 2014 start conflicts with the founding year (1997), so the client must confirm the wording and dates (§14).
13. **Route revalidation changes.** The homepage now reads cached CMS settings in the layout, so it revalidates every 5 minutes instead of daily. The change is inside the existing settings cache window. CMS changes refresh through the existing `settings` tag.
14. **Footer headline case** follows the reference DOM (sentence case).
15. **Mobile footer** is a single column with dividers. Tablet (768px and up) is two columns. Desktop (1200px and up) is four columns. These are our layout, not measured from the reference.

## 7. Missing assets

Assets now in place are listed in `docs/PUBLIC-ASSETS.md`. These are still missing, or unverified:

| Item | Used at | Current state |
| --- | --- | --- |
| X and LinkedIn icons | Menu contact block, footer Follow | No glyph in the reference sprite. Shown as text labels. |
| Footer back-to-top icon and label | Footer navigation | Original vector (`icons/back-to-top.svg`) in a 48px square with a 1px `rgba(255,255,255,0.25)` border, 14px gap, Inter 16px 400 white label. Hover static (measured in rounds 3 and 5). |
| Button arrow and hover movement | Hero and footer CTA | Original vector (`icons/cta-arrow.svg`). The arrow does not move on hover. The label rolls up 56px (round 5). Label box width (239px in the reference) not applied. |
| Menu open-state icon | Menu toggle | The reference open state was not verified. The plus icon stays the same. |
| Mobile footer | Below 768px | Not in the reference DOM at 390px. Our own layout. |

## 8. Verification

Run in this phase:

- `npm run typecheck`: exit 0.
- `npm run lint`: exit 0.
- `NEXT_DIST_DIR=.next-build npm run build`: exit 0. The `/` route is static, revalidate 5m.
- `npm run test:e2e` (root, test database and test ports): 37 passed, 1 skipped (mobile navigation in the tablet project, by design). The mobile navigation test passes in the mobile project.
- Browser checks, dev server, 1440px: header fixed; background rgba 0.4; menu opens by a real click; Escape closes and returns focus to the button; Enter opens; Tab enters the panel; Escape from inside returns focus to the button; a press outside closes; a click on plain panel text keeps it open; five rapid clicks end in the correct state.
- Browser checks, 390px: panel 240px wide, inside the right margin; badge hidden; no horizontal overflow.
- Overflow (scrollWidth minus clientWidth) is 0 at 320, 390, 768, 1024, 1200, 1440 and 1920. Footer overflow is 0 at 390 and 768.
- Axe (`axe-core` through `@axe-core/playwright`, rules as configured by default): no violations in the header or footer, with the menu closed and open, at 1440 and 390.
- Console: no errors from our code in the checked pages. Errors shown during these checks came from the reference site's own scripts, from Next dev HMR during restarts, and from a stale dev compile of an unmodified admin file. The production build compiles that admin file without error.

Not verified:
- Menu open and close timing (see section 2).
- Populated CMS contact and social values (see section 6, item 4).
- Hover states of the CTA and of footer links.
- Focus-visible styling of the menu toggle, checked only by code review.
- Badge threshold between 1100px and 1200px.
- Behaviour at landscape phone heights below 500px (panel `max-height` is in place, not tested).
- Visual pixel comparison. The earlier measurements are close, but pixel-perfect accuracy is not claimed.

## 9. Open items for the client

1. Confirm the routes for Project Delivery, Careers, Design, Academy and Automation, and the Portfolio route (`/portfolio` or `/projects`).
2. Supply an X and a LinkedIn icon if they are wanted (the reference has no glyph for them), and confirm the social platform for each CMS link.
3. Supply the contact email, phone and social links in the CMS settings.
4. Confirm the badge wording, "10th Year of BimgrafX", against the founding-year conflict.
5. Decide whether the legal pages are built, and whether they appear in the footer.
6. Confirm the founding year. The menu caption (2014), the team copy (1997) and the About copy (10 years) disagree.

## 10. Refinement round (assets, homepage intro, grid, footer)

What changed in this round, and what it verified:

- **Original assets** replace the text logo, the neutral menu photo and the placeholder social labels. The full inventory is in `docs/PUBLIC-ASSETS.md`.
- **Homepage intro** (`HomepageIntro`, removed in round 7 and replaced by `HeroIntro`): one GSAP timeline over the hero wordmark, which is measured at run time (`data-intro-target`). Final position measured at 40 px, 119.97 px (1440 px viewport), matching the hero wordmark rect exactly. Timing and easing are in `docs/PUBLIC-MOTION-SPEC.md`.
- **Architectural grid** (`ArchitecturalGrid`): four columns, lines at 0, 25, 50, 75 and 100% of the content width. The lines match the reference footer dividers at 40, 376, 712, 1048 and 1384 px (1440 px viewport). Used on the intro layer, the office section, and the two dark footer bands. Not used over the hero photo.
- **Footer** now has four bands in the reference order: dark CTA, dark navigation, light brand strip with the four original logos, dark bottom bar. Legal labels are text, not links.
- **Office section** (`OfficeLocations`) is mounted once in the website layout, above the footer.
- **Scroll**: the intro stops and restarts the Lenis instance. Back to top goes through the same instance (`bgx:scroll-top`), with a native jump when Lenis is off (reduced motion).

Measured after this round (production build, `next start`):

- Hero wordmark 673 px wide at 1440 px. Client logos 36 px high. CTA 52 px high, with no overlap with the client row.
- Header logo 124 px wide at 1440 and 390 px.
- No horizontal overflow at 1440 and 390.
- Reduced motion: the intro is not rendered, no scroll lock is set, and the hero is visible at once.
- The intro finishes about 5.2 s after load, and the scroll lock is released with it.
- `npm run test:e2e` (root): 37 passed, 1 skipped (same as before).

Deviations and unverified items in this round:

- The hero ticker loop is built from the verified values above. At narrow widths the bottom row is static and scrollable under reduced motion.
- Sampled from the reference: footer band `#0f0f0f` (matches the token), brand strip `#eeeeee` (updated from the provisional `#efefef`), header `rgba(0,0,0,0.4)`, footer headings `rgba(255,255,255,0.5)`, footer links and labels white. Grid line colours in the footer are still provisional (`rgb(255 255 255 / 0.06)`); the reference lines were not sampled at tablet or mobile widths.
- The hero CTA routes to `/contact`. The reference target was not confirmed.
- Office icon-to-office mapping (India Gate, Burj Khalifa, Statue of Liberty) is inferred from the landmarks and the INDIA | UAE | USA line in the footer logo.
- Hero copy omits the "80+" stat, because the client count is still provisional (80+ vs 25+).

## 11. Round 3: final motion and icon refinement

Verified on the reference (1425 x 900 unless stated):
- **Hero ticker**: x 351, width 738 (clip window), centred on the CTA line (y 834). Order WME, TATA, Woods Bagot, DLR Group, Al Arabia, Egis. Gap 40px. Motion 20px/s to the left, linear, no hover pause. Loop 786px (546px of logo boxes + 6 x 40px). Built as two identical sets with the second `aria-hidden`.
- **CTA**: arrow is the original vector (sprite `2047441354`), stroke `#222a35`, 18px. Label `#222a35`, Inter 16px 600, label block 239px wide (not applied, see section 6). Background `#f6f6f6`. Hover: no change measured.
- **Back to top**: up-arrow vector (sprite `1247979269`), white. 48px square with a 1px `rgba(255,255,255,0.25)` border (drawn by `::after`). 14px to the label, Inter 16px 400, white. Hover: no change measured. Click returns to the top (checked).
- **Footer**: band `#0f0f0f`. Brand strip `#eeeeee`. Brand logos 285 x 76 each. Services and bottom links grey, nav headings `rgba(255,255,255,0.5)`.
- **Header**: `rgba(0,0,0,0.4)`, 56px high.
- **Intro (timeline sampled, not changed)**: the centred wordmark is at x 376 (centred for its 673px width), y about 338 (settled) at about 0.7 s. It moves left to x 40 between about 1.0 and 2.8 s, then up to y 120 between about 2.7 and 3.6 s. The white header overlay ("Nav. (White)") fades from 0 to 1 between about 0.85 and 2.8 s. The page scrolls by about 600px around 5.5 s and returns to 0 by about 7 s. This looks like a scroll artefact and is not reproduced.

Provisional or unverified (not changed):
- Intro colour change. The wordmark is not visible in the early reference screenshots (white on white), so the grey-to-black timing relative to the wipe is not measured. Current timing in `HomepageIntro.tsx` is unchanged.
- Intro white-layer retraction and grid-line timing: not measured against the reference in this round.
- Menu open and close durations, plus-icon animation: not re-measured in this round.
- Grid at tablet (768) and mobile (390): not measured.
- Footer scroll reveals, nav link animation and brand-strip movement: no motion captured. Left static.
- Copyright holder: the reference shows "BimgrafX.India", ours shows "Bimgrafx". Client decision.
- Footer brand logo placement is close but not pixel-matched (ours centred in four equal cells).

Checks run in this round: typecheck, lint, production build, `npm run test:e2e` (37 passed, 1 skipped, same as before), axe-core on the public page with the menu closed and open (0 violations), keyboard (Enter opens menu, Escape closes it and returns focus to the toggle, CTA focus outline visible), back to top (scroll 1612 to 0), reduced motion (no ticker animation, duplicate set hidden), horizontal overflow 0 at 320, 375, 390, 480, 768, 1024, 1200, 1280, 1366, 1440 and 1920, and no CTA/ticker overlap at 1200 to 1920.

## 12. Round 4: navigation, routes and page transitions

Verified on the reference (Framer probe, 1440 px):
- Nav links: "Who we are" goes to `./about`, "Portfolio" to `./projects`, "Contact" to `./contact`. The approved paths are `/about`, `/portfolio` and `/contact` (see `docs/PUBLIC-ROUTES.md`).
- **No page transition.** Clicking "Who we are" changed the URL in about 29 ms. No full-viewport overlay or curtain appeared in the sampled frames. The curtain in the site is a proposal, labelled as such (`docs/PUBLIC-MOTION-SPEC.md` §3a).

Built in this round:
- Items with no approved route render as plain text. The homepage CTA and the footer CTA render as `aria-disabled` spans until their pages exist. Nothing links to a 404.
- `aria-current="page"` on the current menu and footer link.
- Back to top uses the `bgx:scroll-top` event through Lenis, with no reload. Read in the code, not clicked in the browser this round.
- Social links with an empty URL are not clickable. Read in the code, not clicked in the browser this round.

Not verified this round: Button and link hover against the reference at each width, social icon artwork, and footer link hover states. These keep the round-3 notes above.

## 13. Round 5: hover interactions

Measured by a per-frame probe (computed style and geometry) and checked with before, mid and after crops. The full table, with statuses, is in [PUBLIC-MOTION-SPEC.md](PUBLIC-MOTION-SPEC.md) §8.

- **Verified and matched on localhost:** the CTA label roll (808 to 752px), the footer CTA roll (423.8 to 367.8px), the "Get directions" roll (21px), the boxed plus turn (90 degrees, about 300ms), and the footer underline.
- **Corrected:** the CTA is not static on hover (see §3 above).
- **Static, matched:** the header logo, the menu label text, back to top, footer brand logos and footer service text.
- **Not verified:** the events section social icon (a pixel change with no DOM style change) and the footer social links' underline (inferred from the nav).
- **Approximation:** the menu link roll is 18px against the reference's 20px, because the link box is 18px here and 22px in the reference.

## 14. Round 6: menu and header correction

Measured with Mode A (position probes) and Mode B (recordings) on the Framer reference and on localhost, at 1440 and 390. The reference was scrolled to 2000px before probing, because its Menu label sits above the viewport at scroll 0. Frame tables and file paths are in [VISUAL-AUDIT-PROGRESS.md](VISUAL-AUDIT-PROGRESS.md) (Round 6).

**Panel motion.** The whole panel moves as one element: `translateX` 250px to 0 and opacity 0 to 1 on open; the reverse on close, with a small move to the right. Curves: open `cubic-bezier(0.30, 0.88, 0.33, 0.98)`, close `cubic-bezier(0.29, 0.70, 0.24, 1.00)`, both 600ms. Reopening mid-close fits about 664ms. No background animation, scale, bounce or stagger. Local open starts about 50ms earlier than the reference.

**Toggle.** A 16px square with a 1px border and a 12px plus inside it. Hover turns the plus to -90 degrees in about 300ms (`cubic-bezier(0.44, 0, 0.56, 1)`). Open turns it to -45 degrees. Hover does nothing while the panel is open. Closing dips to about -38.5 degrees at 125ms, then reaches -90 degrees at about 415ms.

**Links.** Each label rolls 20px up in about 291ms (`cubic-bezier(0.29, 0.9, 0.28, 1)`) inside a 22px box.

**Email.** Colour changes from white to `#8a8a8a` in about 200ms and back on leave.

**Geometry at 1440** (local against reference): panel left 786 against 785.6; toggle label 1341.4 against 1341.4; box 1383, 26 against the same; Home text line 80 against 79.8; email 305 against 304.8; phone 334 against 333.8; glyphs at 810 against 809.6 (24px pitch); photo 1175, 78, 200 x 312 against 1175, 77.8; caption 14px / 19.6px at 362.4 against 362.6; panel height 360.4 against 360.4. The right gap is 21px at 1199, 768, 390 and 320, as in the reference.

**Mobile (390).** Panel height 490.4px matches. The panel top is 54px against the reference's 53.1px. All mobile offsets shift by the same 0.9px and were left as they are.

**Header.** The logo sits at 41px from the left on desktop and 21px on mobile, as in the reference. The header inner adds 1px of horizontal padding. This is a header-only change; the shared Container is unchanged.

**Menu items.** Column 1: Home, Who we are, What we offer, Project Delivery, Portfolio, Events, Contact. Column 2: Blogs, Careers, Design, Academy, Automation. Careers, Design, Academy and Automation, and Project Delivery, render as plain text because no route is approved. The other links keep the canonical routes in §2.

**Contact and social.** The email and phone come from the CMS. The five social glyphs always render, and a glyph is a link only when the CMS holds its URL. Nothing is invented. Today the CMS values are empty, so the row shows glyphs with no links and the email row is empty.

**Differences left in place (need a decision)**
1. **Link reverse on pointer exit.** The reference's roll did not reverse on exit in 5 of 6 runs; it reset only when another link was hovered. Our links reverse on exit. The client or the team must decide whether to copy the reference's sticky behaviour.
2. **Open start.** Local open starts about 50ms earlier. Not adjusted.
3. **Caption.** "© 2026 BimgrafX.India" is provisional. The reference shows "© 2014 - 2026". The founding-year conflict (2014 against 1997) is unresolved, so the client must confirm the wording and dates.
4. **CMS contact and social.** Empty in the current database, so no links appear. The admin dashboard needs the email, phone and the five platform URLs.
5. **Footer copyright** still reads "Bimgrafx" (§6, item 7), a separate decision.
6. **Mobile panel top** is 0.9px lower than the reference (see above).

**Checks run:** `npx tsc --noEmit` passed. ESLint passed on the touched files. Production build passed (exit 0). Navigation E2E: 15 of 15 pass, after the boxed-plus test was changed to target the SVG, because the square is a CSS border and only the SVG turns.

**Not checked:** visual open and close at 320 and 1920; widths 1280, 1200, 1199, 1024 and 768 in a browser (geometry was checked at 1440, 390 and the right gap at the others); keyboard, Escape, outside click and focus return in a browser beyond the E2E tests; console errors on the non-home pages.

## 15. Round 7: homepage alignment (brief 233d)

Commits: `a053f3d` (hero intro), `7752f90` (split CTA), `93bf108` (count-up), `170b0eb` (content), `3b73f51` (carousel), `14875d8` (FAQ and team), `c7f8357` (footer), `3e406e4` (CTA on planned routes), `229e7e3` (E2E). Status per item is in `docs/VISUAL-AUDIT-PROGRESS.md`, Round 7.

- **Hero intro**: `Hero/HeroIntro` replaces the site-wide intro. Timing and behaviour are in `docs/PUBLIC-MOTION-SPEC.md` §1. The reference intro is about 5 s; the brief asks for about 2.2 s, which is implemented.
- **Split CTA** (`shared/Button`, variant `split`): two 52px boxes per slot with a 4px gap. The label and the arrow roll in opposite directions over 380ms with `cubic-bezier(0.22, 1, 0.36, 1)`, and reverse on leave. Tokens: `--bgx-duration-cta-split`, `--bgx-ease-cta-split`, `--bgx-cta-split-gap`. The link variant keeps the old DOM. The reference is enter-only, so the reverse is a deliberate deviation from the reference, as the brief asks.
- **Count-up** (`HomeAbout/HomeStatistics`): the figures count from 0 to 80, 300, 110 and 16 once, when half of the tile is in view (about 1.2 s, ease-out cubic). Reduced motion shows the final figures. The reference has no count-up.
- **Featured carousel** (`HomeFeaturedProjects/ProjectsCarousel`): cards 47.5vw wide (684px at 1440) with a 24px gap, so the next card peeks. Slide 500ms. Autoplay 2.5s, kept from the reference. Drag and swipe snap with a 0.25 threshold. 82vw cards below 1200px. The reference's slide was 1075ms with 12px gaps.
- **Mosque reveal**: static content (`homeShowcase`, the Mosque - Dubai image). Not from the CMS.
- **Team portraits**: 3:4 at desktop (reference 324 x 397). Below 1200px the mobile crop is unchanged.
- **FAQ**: the question column is sticky at 1200px and above (`overflow: clip` on the section, because `hidden` breaks sticky). Several answers can be open at once. The first answer is open on load.
- **Footer**: Disciplines column restored between Our Edge and Follow (seven items, `footerDisciplines`). Back to top moved to the right half of the CTA band, aligned with the headline (x 808, the reference position). Hover turns the 48px icon terracotta (`#c45e2c`). Column x positions at 1440 match the reference (32, 376, 722, 1067).

Not done, or waiting for a decision:

- **What We Do (Services)**: the sticky-frame reveal in the reference differs from the brief's clip-path window. The "As-built" rename conflicts with the standing decision to keep "As-built Modelling". "Read More" arrows and the "• Services" eyebrow were not added. The `ServiceShowcase` changes are uncommitted WIP.
- **Inline link hover** (brief 3B, 300ms slot roll, 4px nudge): not implemented. The reference's 625ms roll is kept.
- **Grid**: the outer edge lines at 40 and 1399 are kept, because the reference draws them; the brief says no edge lines. Internal lines are at 380, 720 and 1060 and match the reference within 0.5px. Line colours were not changed: the brief's alpha values (0.07, 0.08 to 0.10, 0.12) differ from the measured reference (about 0.09 to 0.11 on light, 0.07 on dark, 0.2 on brand). The Mosque 25/75 scrub alignment was not checked. The brief's label positions (India 380, UAE 720) differ from the reference's text (442, 782); the Process CTA (1080 against 1060 locally) and View More Projects (1140 against 1120) also differ. These were not moved.
- **Newsletter form and "Designed by" credit**: not built. Both need the client's decision (standing decisions).
- **Footer icon**: 48px, the reference size. The brief says 36px.
