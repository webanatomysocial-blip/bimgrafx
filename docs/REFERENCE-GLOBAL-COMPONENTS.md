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
- The logo is an image. The asset was not obtainable, so the code uses a text placeholder ("Bimgrafx"). See section 7.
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
| Email | Inter 20px, 500, line height 26px, white. Shown only with CMS data. | same |
| Phone | Inter 16px, 500, grey `#757575`. Shown only with CMS data. | same |
| Social | Icons (YouTube, LinkedIn, Instagram, Facebook, WhatsApp). Shown only with CMS data. | same |
| Copyright in photo | "© 2014 - 2026" | not shown |

Open and close behaviour:
- The reference's button shows a plus sign in a square when closed and a cross in a square when open.
- Opening with a real click was confirmed. Closing by a second click on the button is intercepted by an overlay element in the reference, so it was not re-checked.
- A synthetic Escape event did **not** close the reference panel. A real key press was not tested. A synthetic press outside it did close it.
- **Transition timing was not measured reliably** in this environment (synthetic events did not reproduce the open animation). The implementation uses 400ms for opacity and transform, labelled as a placeholder. Verify in a real browser before launch.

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

- **Menu link hover:** the label rolls up and an identical copy takes its place (a text roll). The colour stays white. This matches the existing `AnimatedLink`. The roll takes about 300ms in the reference.
- **CTA hover** ("Start a Project"): not measured. The CTA was still animating in during measurement, and the hover target moved. The arrow shift on hover is kept as a placeholder and is listed as unverified.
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

The Button component now supports only this style. The unused `dark` and `outline` variants were removed. `Button` is not yet used by any global component, because the reference's header and footer have no CTA.

## 6. Decisions and deviations from the reference

1. **Fixed header, not sticky.** The reference is fixed over the hero. No hide-on-scroll, and no transparent-to-solid change, because neither appears in the reference.
2. **Menu panel is a disclosure, not a modal.** The reference panel is a flyout. Scroll is not locked, so no Lenis pause is needed. Escape and a press outside close it. Focus returns to the button after Escape. Tabbing out closes it. A click on plain panel text keeps it open.
3. **Items without a route are text.** See section 2.
4. **Contact and social values come from CMS settings** (`contactEmail`, `contactPhone`, `socialLinks`), using the existing cached `getSettings()`. A failed read returns null, so the layout still renders and the values are left out. Nothing is hardcoded. In the current database these settings are empty, so the contact block and the Follow column do not show. The populated path was **not verified in the browser** and should be checked once the client supplies values.
5. **Social links are text, not icons.** The reference uses icons for five platforms. Icons were not drawn, because no approved icon assets exist. The CMS labels are shown as text.
6. **Header badge** "10th Year of BimgrafX" is shown from 1200px, as in the reference. It is provisional. The "10 years" claim conflicts with "since 1997" (see REFERENCE-CAPTURE.md §5).
7. **Copyright line** reads "© {year} Bimgrafx", the approved brand name. The reference reads "BimgrafX.India", which we did not copy.
8. **Legal links** ("Privacy Policy", "Terms of use") are not built. No pages exist, and the reference's targets were not confirmed.
9. **"Designed by" credit** is not copied (as approved earlier).
10. **Newsletter** is not built (no backend, as approved).
11. **Client-logo strip** is not built (no assets). See section 7.
12. **Photo in the menu** is a neutral block (`#262626`, 200 x 312). It is a placeholder for the missing image asset. It is not a replacement photo. The reference's caption "© 2014 - 2026" on the photo is not copied: 2014 conflicts with the founding year (1997) and with "10 years".
13. **Route revalidation changes.** The homepage now reads cached CMS settings in the layout, so it revalidates every 5 minutes instead of daily. The change is inside the existing settings cache window. CMS changes refresh through the existing `settings` tag.
14. **Footer headline case** follows the reference DOM (sentence case).
15. **Mobile footer** is a single column with dividers. Tablet (768px and up) is two columns. Desktop (1200px and up) is four columns. These are our layout, not measured from the reference.

## 7. Missing assets

These could not be obtained, or their use could not be confirmed. Nothing was replaced with an inaccurate stand-in.

| Asset | Used at | Current stand-in |
| --- | --- | --- |
| Bimgrafx logo (SVG or PNG, 124 x 29 at header size) | Header, footer | Text "Bimgrafx" in Poppins 600 |
| Menu photo (200 x 312) | Menu panel, desktop | Neutral block `#262626` |
| Client logos (four, on light grey) | Footer strip | Not built |
| Social icons (YouTube, LinkedIn, Instagram, Facebook, WhatsApp) | Menu contact block | Text labels from CMS |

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
2. Supply the logo, the menu photo, the client logos, and the social icons if icons are wanted.
3. Supply the contact email, phone and social links in the CMS settings.
4. Confirm the badge wording, "10th Year of BimgrafX", against the founding-year conflict.
5. Decide whether the legal pages are built, and whether they appear in the footer.
6. Confirm the founding year. The menu caption (2014), the team copy (1997) and the About copy (10 years) disagree.
