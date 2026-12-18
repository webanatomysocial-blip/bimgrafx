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
| Hero (crop, wordmark, ticker speed, CTA hover, transition) | Partly corrected (Round 5) | The "80+ Clients trust us" figure was missing: `heroStatistic` was defined but not rendered. Built now: 315 x 61 at x 40, bottom 40, translucent grey, label broken after "to", fades in with the clients row. Wordmark, lead, logo row and CTA line up. Photo crop and position match visually at 1440 (same framing, CTA box 1 px off horizontally). Mean pixel difference 4 to 10 levels over the photo, not chased. Ticker speed and intro timing not measured this round (the ticker moves, so a single frame is not comparable). |
| About and statistics (counters, stagger, grid) | Corrected (Round 6, milestone 2) | Tile imagery and gradients match the reference (mean difference 1 to 2.5 levels per channel on the three tiles checked). Counters: the reference shows static figures (300 at all times, no animation on the element, checked per frame), so the count-up was removed. The clients figure is withheld by decision (`homeStatistics`, value null) while 80+ and 25+ are provisional. The reference label "Skilled Professionalsds" is a typo and is not copied. |
| Events (tabs, photo, rows) | Corrected (Round 5, milestone 2) | Tab row, date row, title, description, link and grid lines measured against the reference at 1440 (see "Events (milestone 2)"). Photo and Instagram overlay are data differences (CMS flyer; no Instagram link in the test settings). |
| Services (sticky images, card hover) | Corrected at 1440 (milestone 3, see "Services (milestone 3)") | Copy elements within 1 px of the reference, photos pin and slide over each other on the reference timing, section height 4254 (reference 4254). Mobile and tablet not yet checked. |
| Process | Corrected (milestone 3, see "Process (milestone 3)") | Band colour (brand blue). Column layout, numerals, rules and edges match the reference within 2px at 1440. Entrance added: the four columns rise 40px and fade in, starting about 125ms apart (settle times within 15ms of the reference). Full-height grid lines removed (the reference has none here). Section height 1304.6 vs 1305.6. Hover: none on either site. |
| Team | Corrected (milestone 4, see "Team and Blog (milestone 4)") | Title and grid spacing match the reference at 1440: image 410, name 815, role 842, location 865 from section top; section 1010.8 (reference 1012). Title fades in (opacity only). Photo hover: none on either site. Mobile not yet checked. |
| FAQ | Corrected (milestone 4, see "FAQ (milestone 4)") | Accordion geometry at 1440 within 1 to 2 px: question column at x 759, icon at 1349 (reference 1349), answer 188, separators 369, 441, 512, 584 (reference the same). Mobile at 390: question 17px, answer and numbers 15px, label width 246, list 14px lower. Duration, easing and hover not yet measured. |
| Careers | Corrected at 1440 and 1024 and 390 for layout (milestone 4, see "Careers (milestone 4)") | Panel, label, title, body, CTA box and photo box match the reference at 1440, 1024 and 390. Mobile photo zoom still differs (edge strips about 50 levels). Entrance and CTA hover not measured. |
| Latest blogs | Corrected (milestone 4, see "Team and Blog (milestone 4)") | Card row offset (29px) fixed. Title, dates and images at the reference positions at 1440 (images 335, dates 347, titles 671, section 855). Image hover scales to 1.1 over 0.96s; date and title do not change. Mobile not yet checked. |
| Offices | Pending | |
| Footer | Pending | See Priority 4. |

## Priority 4: Global components

| Item | Status | Evidence / note |
|---|---|---|
| Header over white (grey band) | Pending, partly verified | One frame matched: local header over white shows the same grey band as the reference. Other states not checked. |
| Header over hero, dark, photo, during scroll, menu open/close | Pending | |
| Menu items, boxed plus rotation, roll, flyout | Pending | |
| Footer (entrance, CTA, links, social, offices, back to top) | Pending | |

### Team and Blog (milestone 4)
- Team: the `.grid` top margin is 87px (was 58), name top 8px (was 18), role and location 4px below the name. Title wrapped in a `Reveal` opacity frame (`HomeTeam.module.css` `.titleFrame`). Measured relative to section top at 1440: image 410 (reference 410), name 815 (815), role 842 (841), location 865 (865), CTA span 302 (301). Title fade: reference 73 opacity changes over about 1.2s, ours fades from opacity 0 to 1 between scroll 10000 and 10800 (trigger at 85%). Earlier local check returned zero changes only because the probe jumped past the trigger point.
- Blog: card row margin 78px (was 49), section bottom padding 120px (was 149), text inset 12px top (was 16). Image hover is `scale(1.1)` over 0.96s with the standard ease (reference: starts about 130ms, ends about 880ms). Date and title do not change on hover. Titles wrapped in a `Reveal` opacity frame.
- Section cascade (`Section.module.css`): the base `.section` padding rule was overriding module padding depending on bundle order. Importing `Reveal` into HomeTeam and HomeBlog changed that order: Events grew by 80px, Featured shrank by 42px and Team moved 39px down. The base rule is now `:where(.section)` (zero specificity). Section heights match the reference again within about 3px (see the section table). Inner pages that use the shared section need a visual recheck.
- Test-data caveat: absolute section positions depend on the fixture (the Featured cover aspect and the E2E reseed). Team and Blog checks were made relative to the section top.

### FAQ (milestone 4)
- Row: question text at x 759 (number cell 35px, was 39px). Icon 28px box at x 1349 (padding-right 27px, was 40px). Closed row 71.4px (trigger bottom padding 23px with the 1px separator), matching the reference separators at 369, 441, 512, 584, 655, 726, 798 within 1 to 2 px.
- Open answer: starts 2px inside the question row (`margin-top: -2px`), text at 188 (reference 188), bottom padding 65px. The open row has no bottom separator, as on the reference.
- Mobile (390): lead 318px wide, CTA 24px below the lead, list 14px lower, question 17px in a 246px column (two lines for the first question), answer and numbers 15px. Answer at 455 (reference 454).
- Not measured: accordion height animation (duration and easing), plus icon rotation timing, hover, tablet (768 and 1024).

### Careers (milestone 4)
- Shared `SectionLabel` is now Poppins 500 14px (reference labels are Poppins on every homepage section; Services and Offices already matched). Inner pages that use the label will change: check them in the inner-page pass.
- Careers: the label is uppercase on the reference ("CAREERS"), the bullet on the green panel is solid (not 45%). Title is 28px at 768 and 390, 36px at 1024, weight 500 below 1200. Body 31px below the title at 768 and below, body colour #121212 (reference). CTA: 280px box (224px label cell) and 32px below the body, black block, white label.
- Photo: the reference box is 1587px wide at 1440 (110%, from x 0) and 543px wide below 1200, starting 214px left of centre. At 1440 the crop now matches (mean difference 7 levels on the right side). At 390 the crop still differs (edge strips about 50 levels, shift search found no offset), so the photo zoom is open.
- Section height 572 at 768 and below, 582 from 769 to 1199.
- Not measured: Careers entrance, CTA hover roll, mobile photo zoom, 1199 and 1200 boundary. The copy keeps the filled-in wording ("At Bimgrafx," where the reference reads "At ,").

## Architectural grid (design fidelity)

| Item | Status | Evidence / note |
|---|---|---|
| Horizontal coordinates at 1440 | Matched | Reference 40, 380, 720, 1059, 1399. Ours 40, 380, 720, 1060, 1399 (within 1 px). |
| Light line colour | Corrected | Reference `#e3e3e3` (About) and `#e8e8e8` (Featured) on white. Token now `rgb(10 10 10 / 0.1)` (about 230). Was 6 % black (about 240), too faint. |
| Dark line colour | Corrected | Reference `#232323` on `#121212`. Token `rgb(255 255 255 / 0.07)`. |
| Brand (blue) line colour | Corrected | New `brand` variant and token. |
| Lines on Team and FAQ (white) | Corrected | Removed on the homepage. |
| Lines behind the Featured reveal | Corrected | Added. |
| Grid on the homepage Events band | Corrected | Reference shows no lines in the band (empty area reads 255 at x 40, 380, 720, 1060, 1399). Removed from the Events section. |
| Grid on other pages (About, Services, Contact, Projects, Insights, Offices, Events page) | Pending | The shared light token changed, so these now render darker. Each page needs a measured check against the reference. |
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

## Round 10: Services and footer, with About regression (brief 233d, fourth)

Status: **Services and footer are not complete.** Section tables: `docs/SERVICES-VISUAL-MOTION-AUDIT.md` and `docs/FOOTER-VISUAL-MOTION-AUDIT.md`.

Commits on `feature/public-website`: `72c3101` (ecosystem, hero fit, industries offset, disabled newsletter). Divider, test and document changes are in the commit that adds this round.

### Services and footer: what changed and what was checked

- `services.spec.ts:30` investigated. The selector `li[data-index='2']` and the class `stageImageActive` were removed in `acdc7d2`, which replaced the opacity switch with sticky frames (the reference has no fade). Cause: an outdated test, not a regression. The test now checks what the user sees: at the middle of the viewport, the photo is `service-03-construction-bim`. Passes; the stricter visible-result check was not weakened.
- Ecosystem hover: a fresh settled screenshot shows the white panel, Samyog logo and `02`. An earlier capture showing a white strip was taken during the transition. Card icons: the broken icon in the IDE screenshot was an earlier capture; the live page loads all four (natural size 32 px).
- Footer newsletter: shown disabled, with the note "Newsletter sign-up is not available yet." Inside the CTA band at every width.
- Footer nav dividers, pixel-measured against the reference at 1440 (screenshots at the same bottom scroll): top and legal rules both run x 0 to 1251 and are #313131 (the legal rule sits at y 821, as on the reference). Column dividers at x 355, 697 and 1039, ending at y 433, 367 and 287 (match exactly). The shared `ArchitecturalGrid` no longer draws full-height lines in the footer nav; its `footer` variant is now unused (candidate for removal).
- Responsive structural probe at 1920, 1440, 1280, 1200, 1199, 1024, 768, 480, 390 and 320: document overflow 0 px at each; no page errors; the newsletter stays inside the CTA. Pixel comparison not done.

### Regression checks (After shared CSS, grid, footer and button changes)

- Dev target, full suite: **126 passed, 0 failed, 13 skipped** (by design: load-more needs `BGX_E2E_PAGINATION=1`; collapsed navigation is mobile-only).
- Production target, first full run (before the probe was in the build): 120 passed, 6 failed, 13 skipped. Four were transition tests that failed because the production build was made before `e2e/…/e2e-transition-probe` existed (the E2E config writes that route at run start). Rebuilt with the probe present (`.next-prod` contains the route): all four pass. Second full production run: **124 passed, 2 failed, 13 skipped** (the two below).
- Production, two remaining failures: `insights.spec.ts:28` and `projects.spec.ts:38` expect 404 for unknown, draft and archived slugs. Production returns 200 (dev returns 404). The routes were built in `b090edc` and `f7a6919`, before this round; not caused by these changes. Likely cause: the article and project pages are partial prerenders that stream `notFound()` after the shell has been sent, so the status is 200. Not fixed here: it changes route behaviour and soft-404 handling, which needs a decision.
- About page under production: 6 of 6 pass, including the overflow checks at the reference widths and noindex. The About footer is the same shared component: screenshotted at the bottom of the page, it shows the same dividers, rules and brand strip as the Services footer.
- Production build (`next build` with the test API on 5100, stopped by PID): exit 0, zero warnings, both times.
- Backend `tsc` build: exit 0.

### About page decisions (confirmed by the owner, this round)

1. Leader names and designations stay visible below 1200 px. Responsive typography, spacing and card proportions still need adjusting to keep the approved quality (pending).
2. Existing leader photographs are kept for now. No AI replacements, face edits or artificial upscaling. Requirement recorded: higher-resolution originals from the client (client-dependent blocker).
3. The leader portrait top-to-bottom reveal is preserved (as recorded in Round 9).
4. The Journey carousel's measured manual navigation and drag behaviour is preserved; no auto-advance.
5. The Life gallery's measured continuous scrolling is preserved.

### About pending corrections (for the next consolidated verification pass)

- Story section height at 1024 px (381 against 419 on the reference).
- Vision section height at 1024 px (453 against 393).
- Vision starting position at 1920 px (42 px lower locally).
- Vision accordion animation duration and easing (not measured on the same probe).
- Leadership portrait hover interactions (not measured on the reference).
- Journey touch dragging (not tested with touch emulation).
- Mobile Vision layout and sticky behaviour (not measured).
- Responsive pixel comparisons (geometry only so far).
- Frame-by-frame 60 fps comparison recordings (not produced).
- Production E2E, console and hydration checks: production E2E run above; console errors are checked by the shared `watch` fixture in each test; a separate hydration-warning scan was not run.

### Services and footer: open items

1. Services: entrance timing (cold, refresh, navigation, back/forward); CTA label cell colour and destination; ecosystem heading ink after the tracking fix; keyboard and touch on the cards; industries captions after the shift and industry hover; Offices spacing (decision); directions URLs; recordings (Mode A and B); responsive pixel comparisons; global header.
2. Footer: nav text about 5 px lower locally; the footer and page are 7 to 8 px lower than the reference (traced to the industries changes above, not confirmed); copyright wording, "Designed by" credit and Privacy/Terms targets (decisions); Back to top hover and focus; rule and divider widths at 1920 (not measured).
3. Production soft-404 on insights and projects (above).

## Round 9: About page, third pass (brief 233d, third)

Status: **About is not complete.** Items below are verified or measured; the open list is at the end.

Commits on `feature/public-website`: `46bd629` (team cards), `60b5501` (leader reveal, team intro fade), `6f78793` (hero, Story, lines), `847afe1` (office range, timeline step), `a6b8d2e` (reduced motion, tablet band).

### Verified (measured on the live reference at 1440 unless noted)

| Area | Reference | Localhost | Status |
|---|---|---|---|
| Leader portraits | Recording 10.21.16 AM, 63.9 to 64.7 s (100 fps): each photo clipped top to bottom, size and crop fixed, about 0.55 s. Captions after. | `LeaderGrid`: clip 100% to 0%, 0.55 s power1.inOut; captions 0.4 s after 0.5 s | Implemented from recording |
| Team intro | Label, heading and paragraph share one opacity fade, 1.05 s power4 out, starts at heading top 882 px | `FadeInBlock` 93% trigger, same curve | Matched within about 15 px at trigger |
| Join link, group labels, Our Leaders label | Opacity 1 throughout | Static | Matched |
| Technical and operational cards | Per card: opacity 0 to 1, 18 px rise, 0.4 s, 55 ms per column, once; edge is a 1 px `::after` at rgba(0,0,0,0.12), 0.24 on hover; hover background #fafafa, shadow 0 4px 12px 6% | Same values | Matched |
| Hero photo | 36% black shade (luminance ratio 0.645 at four regions); white 20% lines at 40, 380, 720, 1060, 1399 | `shade` and `gridLines` props (About only) | Matched within 1% |
| Hero entrance | Photo scale 1.3 to 1, expo ease-out 2.05 s after 0.38 s; title and intro rise 80 px; CTA static | Same, start state in CSS | Matched (dev hydration adds about 0.3 s) |
| Hero scroll-away | Ordinary scroll, no scale or parallax | Unchanged | Matched |
| Hero band 1024 to 1199 | 613 px at 1100, 628 at 1150, 642 at 1199 | Fit `600 + (100vw - 1024) * 0.24` (618, 630, 642) | Within 5 px |
| Story statement | Each word fades 0 to 1 and rises 20 px at 98% of the viewport, 0.45 s power2 out | Same (timing sample: 0.46 against 0.46 at 253 ms) | Matched |
| Story paragraph | Opacity only, starts at 75% of the viewport | Same | Matched |
| Story label and wrapper | Opacity 1 throughout | No block fade (removed `Reveal`) | Matched |
| Journey timeline | No auto-advance (first card static for 8 s). Next moves one card (364 px) in about 1.06 s, `cubic-bezier(0.22,1,0.36,1)`. Drag follows the pointer 1:1 and snaps to the nearest card | `STEP_MS` 1060; drag matches | Matched |
| Vision pin | Title sticky at top 0 from scroll 2370 to about 2480 | Same within 2 px | Matched |
| Office photo, 296 px range | 2904 to 3200 at 1440, clip `inset(230px 26.7265%)` to `inset(0)`, power3 in-out. Frames at 0, 10, 25, 50, 75, 90, 100%: insets agree within 7 px | Range set to 296 px | Matched (frames in `visual-audit` sheet, see below) |
| Life gallery | 11 images, 451 by 315 boxes, about 114 px/s leftward, no hover pause, no drag response, heading and label static | 113.5 px/s, same boxes, same behaviour | Matched |
| Architectural lines | Offices and footer have lines; Story, Timeline, Vision, Team and Life have none at the content columns; the hero has lines over the photo | Lines removed from Story, Vision, Team, Life; hero added; Offices unchanged | Matched |
| Reduced motion | n/a | Photos, captions, intro, hero photo and cards end in their final state; no console errors | Verified on localhost |

Fixed along the way: GSAP effects that depend on the reduced-motion flag had no `revertOnUpdate`, so a first-run tween stayed active after the flag changed (cards stayed at opacity 0). Fixed in `a6b8d2e`.

### Responsive (1920 to 320): what was measured

Page height, hero height, title size, section tops and overflow were compared with the reference. No horizontal overflow at any width. Differences found:

- Title size reads 180 px on the reference and 248 px locally. This is not a mismatch: the reference title sits in an SVG `foreignObject` scaled by about 1.378 (180 x 1.378 = 248). Tracking matches too (-9 px x 1.378 = -12.4 px).
- Leader captions below 1200 px: the reference has no leader names or roles in its DOM at 1199, 1024, 768 or 390 (page text search finds none). Localhost shows them. The gap between portraits is therefore 22 px on the reference and about 74 px more locally. This accounts for most of the 1024 to 390 height difference (about 210 px at 1024). **Decision needed**: remove the captions below 1200 to match the reference, or keep them.
- At 1024: Story is 38 px shorter locally (381 against 419); Vision is 60 px taller locally (453 against 393). Not diagnosed yet.
- At 1920: Vision starts 42 px lower locally (2359 against 2317). Not diagnosed yet.

### Open (not done in this round)

1. Leader caption decision below 1200 px (see above).
2. Story and Vision differences at 1024 and 1920 (above).
3. Accordion height timing: the reference grows the Mission section from 665 px to 804 px in about 0.4 s. Local not measured on the same probe (the probe's text match failed on localhost).
4. Leader hover and any click interaction: the reference was not measured for hover on the portraits; localhost has none.
5. Journey touch gestures: not tested on a touch device emulation.
6. Mobile Vision behaviour and the Vision sticky copy below 1200 px: not measured.
7. Frame-by-frame 60 fps recordings and side-by-side videos: not produced. Frame sheets for the Office effect (seven positions, both sites) are in `scratchpad/about2/office-frames/office-compare-sheet.png`.
8. Production build with the API up: passed (`NEXT_DIST_DIR=.next-prod BACKEND_URL=http://127.0.0.1:5100`, exit 0, no warnings; the test API on 5100 was stopped afterward). Not run: production E2E, console and hydration check on the production build. Dev results: About spec 7 of 7; full E2E 125 passed, 1 failed (`services.spec.ts:30`, `data-index` removed in `acdc7d2`, outside About), 13 skipped.
9. Responsive screenshot comparison at each of the nine widths: measured geometry only, no pixel diffs.
10. Leader portrait resolution: the sources are 363 to 381 px, the same files the reference serves (its originals are no larger). At 1024 they are shown at 968 px, about 2.7 times native, so they soften. Needs higher-resolution originals from the client.

## Round 8: About page and shared footer (brief 233d, second)

Reference: `https://bimgrafxv2.framer.website/about` (the `version-2` path returns 404). Measured at 1440 px with a DOM probe for label and hairline positions, plus pixel columns and side-by-side crops.

Commits on `feature/public-website`: `cb6f6f7` Timeline and Story, `dbefa1b` Story word reveal, `a26564c` hero entrance, `37b9930` Vision and Mission, `fa0081d` team, `fabea25` Offices and marquee, `2413183` footer dividers.

| Brief section | Status | Evidence / note |
| --- | --- | --- |
| 1. Column lines and alignment | Verified, decision needed | Internal hairlines at 379.8, 719.5, 1059.3 on the reference and 380, 720, 1060 locally (within 0.5 px). Story, Team and Vision headings and the Join and Offices columns sit on the lanes. The reference draws **no** hairlines in Story, Vision or Team (pixel check), and draws them over the hero photo. The brief asks for lines on the light sections and under the photos. Kept as the brief asks; the client decides. |
| 2. Hero | Corrected | Entrance: photo fades in, title and intro rise 20px, CTA fades in (about 1 s, opt-in on `PageHero`). The intro box is 660px, so it breaks before "to", as the reference does. "Our Work" already uses the shared split roll (verified: track at -56px, 380ms). |
| 3. Story | Corrected, one difference | "• Story" uses the shared square bullet, now centred on its label (it was centred on a stretched row). Each word darkens from 18% in order, scrubbed to scroll (sampled). The paragraph fades up 12px. Difference: the reference breaks line 3 before "and"; local keeps it. |
| 4. Our Journey | Corrected | "• Timeline" eyebrow (1200px and up only, as the reference). Track at the 40px lane with a sliver of the previous card, as the reference. Native snap scrolling placed card 1 at x 0; replaced by a transform track. One click moves one card in 450ms; the loop is seamless (checked through a wrap); drag snaps to the nearest card. Controls end at x 1120 (reference). |
| 5. Vision and Mission | Corrected | Items open and close independently. Vision open by default on desktop. Grid-row transition 350ms, body fades. Description box 548px (reference wraps "environment" to line 2). The active row has no grey fill (none in the reference). |
| 6. Office Preview | Matches reference, brief differs | The window opens from 386 to 1055 (reference lines), about 670px at rest, not 50vw (720px). Kept the reference. Badge keeps its 16px inset from the window. Scrub verified in an earlier round, not repeated. |
| 7. Team | Corrected, two differences | "Join Our Team" uses the shared roll (`AnimatedLink`, new `disabled` mode for the unbuilt `/careers`) and a 4px arrow nudge. Subcopy 450px (reference). LinkedIn icon top right on all 23 cards, muted grey, #0a66c2 on hover. **No profile URLs are supplied**, so the icons are not links yet (`AboutPerson.linkedin`). Leader portraits stay 324 x 397 (reference) rather than the brief's 4:4.2. Card entrance is a block fade, not per card. |
| 8. Life and Offices | Corrected | Marquee: time-based, seamless, right to left, above the lines (`z-index` 10). "Get directions" already had the 21px roll; added the 4px arrow nudge. The Offices block is in the global layout, so the homepage has the nudge too. |
| 9. Footer | Corrected, three not built | Dividers added (top `#313131` to x 1384; legal `#262626` to x 1352). Pixel rows match the reference (y 8053 and 8772). Disciplines, Back to top, logos and captions were already there. **Not built** (standing decisions): the newsletter form (no backend) and the "Designed by" credit (waits for client approval). Copyright stays "Bimgrafx" (approved brand), not "BimgrafX.India". |

Checks: `tsc --noEmit` and `eslint src` pass. Production build passes (zero warnings). Dev E2E (about, homepage, navigation, transitions, seo): 57 passed. Production E2E (about, homepage, navigation): 45 passed. The About accordion test now asserts independent items, as the brief asks.

Not checked: mobile widths for the new Timeline drag and the footer dividers (only desktop was measured); the Office scrub endpoints at this round; keyboard focus on the new roll links; the dark colour variant of Join Our Team.

## Round 7: homepage alignment (brief 233d)

Commits on `feature/public-website`: `a053f3d` hero intro, `7752f90` split CTA, `93bf108` count-up, `170b0eb` content, `3b73f51` featured carousel, `14875d8` FAQ and team, `c7f8357` footer, `3e406e4` CTA on planned routes, `229e7e3` E2E updates. Details are in `docs/REFERENCE-GLOBAL-COMPONENTS.md` §15 and `docs/PUBLIC-MOTION-SPEC.md` §1 and §10.

| Brief section | Status | Evidence / note |
| --- | --- | --- |
| 1. Grid lines | Decision needed | Internal lines at 380, 720 and 1060 match the reference within 0.5px. The brief's edge-line rule, colour alphas, label positions and the Mosque 25/75 scrub are not resolved (see §15). |
| 2. Hero white reveal | Corrected | Moved out of the global preloader into `Hero/HeroIntro` (2.2 s). Dev: mark ends at x 40, y 120; layer `translateY(-900px)` by 1.8 to 2.0 s. Production E2E intro tests pass. Reference is about 5 s; brief timing kept. |
| 3A. Split CTA | Corrected | Opposing roll, 380ms, reverses on leave (frames checked at 1440). Join us rolls on its planned span (`3e406e4`). The dark variant's colours were not checked. |
| 3B. Inline link hover | Not done | 300ms and 4px nudge not implemented. Reference 625ms kept. |
| 4. About count-up | Corrected | 0 to 80, 300, 110, 16 once in view; no replay after scrolling back. Reduced motion shows final values. |
| 5. Featured carousel | Corrected (1440 and 390) | Card 684px at 1440 (47.5vw), gap 24px, next card peeks; cards 320px at 390; arrows 44px bottom right; year then title. Only one featured project exists in the dev and test data, so looping and 500ms were checked by a programmatic click (one card per step, track resets). Spacing before the Mosque reveal was not measured. |
| 5. Mosque reveal | Corrected (content) | Static `homeShowcase` image (`mosque-dubai.webp`). Scrub not re-measured this round. |
| 6. What We Do | Not done | Window reveal, "As-built" rename, "Read More →" and "• Services" not done. Conflicts: reference uses sticky frames, and the standing decision keeps "As-built Modelling". `ServiceShowcase` WIP is uncommitted. |
| 7. Leaders 3:4 | Corrected | Desktop portrait 3:4, `object-position: top`. |
| 7. FAQ | Corrected (sticky, multi-open) | Sticky column at 1200px and up (`overflow: clip`). Multi-open works; first item open on load (E2E). #F7F7F7 active row, 45° rotation and the 8-item count were not checked. |
| 8. Join us dark CTA | Partly verified | Roll works on the planned span. The dark colour variant was not checked this round. |
| 9. Latest Articles | No change | Matches the reference overlay. Differences kept: hover zoom 1.1 (brief 1.06), card height 400 (brief minimum 420), title weight medium. |
| 10. Footer | Corrected | Disciplines restored; Back to top moved to the right half (x 808), 48px icon (reference), terracotta hover; column x positions match the reference at 1440. Newsletter form and "Designed by" credit not built (standing decisions). |

Checks in this round: `npx tsc --noEmit` passed after each section. ESLint on touched directories and the full `frontend/src` passed. Production build passed (exit 0, zero warnings). Production E2E on navigation, homepage and transitions: 46 passed on the second run. The first run had 4 failures, all in `transitions.spec.ts`: `next start` served a build made before the test-only probe route existed, so the probe returned 404. The fix was a rebuild with the probe present; the probe is removed after each run, and the build was then redone without it.

Not checked: mobile widths for most sections, Mosque scrub, inline link hover, keyboard focus beyond the E2E tests, production navbar timing measured by itself.

## Round 6: menu and header (milestone 1 correction)
Recordings (gitignored, under the repo's `visual-audit/menu/`):
- 1440 open, close, reopen, rapid close then open at 150ms, link hover: `desktop-1440/{reference,local}/video.webm` and `probe.json`, with `desktop-1440/side-by-side.mp4`.
- 390: `mobile-390/{reference,local}/` and `mobile-390/side-by-side.mp4`.
- Navigation (scroll, open, click "Contact"): `nav-1440/{reference,local}/` and `nav-1440/side-by-side.mp4`. Local marks: `open-after-scroll`, `click-contact`.
- Probe JSON was taken per animation frame (rAF). The side-by-side videos are about 25fps from the recorder, not 60fps.

Panel translate (px) and opacity, sampled from the rAF probe:

| Time after open (ms) | Reference translate / opacity | Local translate / opacity |
| --- | --- | --- |
| 0 | 244.6 / 0.02 | 250.0 / 0.00 |
| 50 | 244.6 / 0.02 | 229.6 / 0.08 |
| 100 | 232.2 / 0.07 | 169.6 / 0.32 |
| 150 | 175.2 / 0.30 | 115.4 / 0.54 |
| 200 | 119.1 / 0.52 | 72.8 / 0.71 |
| 300 | 47.1 / 0.81 | 26.9 / 0.89 |
| 400 | 16.7 / 0.93 | 9.8 / 0.96 |
| 600 | 1.8 / 0.99 | 0.5 / 1.00 |

Close, translate in px (opacity falls from 1 to 0 on both):

| Time after close (ms) | 0 | 50 | 100 | 150 | 200 | 300 | 400 | 600 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Reference | 0 | 15.1 | 71.1 | 127.8 | 171.5 | 220.8 | 240 | 249 |
| Local | 0 | 34.8 | 90.8 | 144.2 | 184 | 224.8 | 241.2 | 250 |

The panel curves are fitted to the reference frames (open RMS 0.003, close RMS 0.004). The toggle curve is taken from the icon probe, not the wrapper probe, which measured the box and not the plus. Local open starts about 50ms earlier than the reference, which started about 84ms after the mark. Not adjusted.

Geometry at 1440, local against reference: all values within 0.4px (see REFERENCE-GLOBAL-COMPONENTS §14). Mobile panel top is 0.9px lower (54 against 53.1). Not changed.

Changes this round:
- `SiteMenu.tsx` and `SiteMenu.module.css`: whole-panel transform and opacity, toggle plus with the close dip, contact block always rendered, five social glyphs, photo at 200 x 312 with the caption.
- `AnimatedLink.module.css`: roll geometry 22px box, 20px travel, 291ms.
- `Header.module.css`: 1px inner padding.
- `tokens.css`: menu durations and curves.
- `social-icons.ts`: `menuSocialRowFor` (no invented URLs).
- `section-copy.ts`: `headerCopy.photoCaption`.
- `menu-photo.webp`: full 2400 x 1600 WebP (was 1200 x 800, which looked soft).
- `e2e/tests/navigation.spec.ts`: the boxed plus test targets the SVG.

Checks: `tsc --noEmit` passed; ESLint passed on touched files; production build exit 0 (three runs); navigation E2E 15 of 15.

Not verified: open and close at 320 and 1920 in a browser; 1280, 1200, 1199, 1024 and 768 visually; keyboard, Escape and focus return beyond the E2E tests; console errors on other pages; the events social icon hover (not built).

## Round 5: buttons (milestone 1)
- Mode B hover recordings had two faults, both fixed in the tools: the probe sampler could not take Playwright selectors such as `:has-text` (rows were empty), and the hover target was never scrolled into view (the pointer missed it). `record.mjs` now tags the target after load; `hover-target.mjs` scrolls first.
- Button variants are in `frontend/src/components/website/shared/Button/` (`variant="filled" | "link"`). The filled arrow changed from 18 to 20px; the filled label cell is now a separate cell with a 4px gap, not one continuous box.
- E2E: two CTA roll tests in `e2e/tests/navigation.spec.ts` described the old copy roll. They now check the enter-only settle (getAnimations, then rest).
- Verified: typecheck, lint, homepage E2E (25 passed), full E2E before the test update: 124 passed, 2 failed (the two old roll assertions), 13 skipped. After the update, the hover and focus group passes (5 of 5). A full run after the update has not been repeated yet. Audit build rebuilt and served on 3400.

### Homepage stack after the button change (Round 5, 1440)
- About: the 52px filled CTA became a 23px link, which shrank the section by 29px. The bottom padding (49px) had been tuned to the filled block. Now 80px, with the link row 80px below the tiles (reference 80px). Headline wraps after "expertise." (title max-width 760px). Lead is 690px wide (reference line 2 is 681px). The label marker sits at the top of the row, not the middle.
- Team and Blog: the same 29px loss from their link CTAs. Bottom padding now 154px and 149px at desktop widths. Narrower breakpoints are not yet checked.
- Result: every homepage section top is within 2px of the reference, and every height within 3px (How We Work +3, already recorded). The Process "Get in Touch" box and the footer CTA are 2px from the reference. The earlier 31px and 86px offsets were the About shortfall.
- Featured "View More Projects" box top: 2580 (reference 2580), after moving its offset from 55px to 38px.
- Hero: statistic figure added (see the Hero row). Reference 315 x 61 box at (40, 799), its label starts at x 116.

## Round 4 (this session): cascade fix, recording tools, Process

### Root cause found: public reset beat component modules
- `styles/website/reset.css` and `typography.css` used `.website-root :where(h1, …, p) { margin: 0 }`. `.website-root` gives specificity 0,1,0, so the reset equalled every module class and won by load order. Module `margin-top` values on headings and paragraphs were silently zeroed across the site (for example Process title and summary, Team names, About stats, Events and Contact titles). Some weights were also overridden (step titles 600 instead of 500).
- Fix: `:where(.website-root) :where(…)` (specificity 0), which is what the reset's own header comment describes.
- Effect, measured on the audit build at 1440: homepage section tops now within 1–3 px of the reference for every section from About to Locations. Page height 16581 px vs reference 16582 px (before: 16572 with Process 128 px short and other sections misplaced). Full E2E: 126 passed, 13 skipped.

### Recording tools (Priority 1)
- **Mode A** `scripts/visual-audit/position-capture.mjs`: scrolls to section-relative progress (0–100 %), waits for scroll to settle, records rects, opacity, transform, scale, translate and clip-path per probe, and one screenshot per step. Forward and reverse. Validated on the Featured reveal: clip progress matches the reference to 4 decimals in both directions (`visual-audit/homepage/desktop/position-featured-ref/` and `position-featured-local/`). Options: `--sel-ref`, `--sel-local`, `--scope`, `--probe`, `--domain-end-px`.
- **Mode B** `scripts/visual-audit/record.mjs` with `--target-ref` / `--target-local`, plus `scripts/visual-audit/scripts/hover-target.mjs` (fixed pointer path, marks `enter-n` and `leave-n` in `window.__marks`) and `scripts/visual-audit/probe-summary.py` (start latency, settle time, distance per mark). Test: `visual-audit/interactions/hero-cta/{reference,local}`.
- Hero CTA hover, Mode B: both sites roll the label out of a clipped box on hover (frames at 120 ms show the label dropping under the box edge on both). Timing and distance not yet measured: DOM probes saw no descendant change on the reference, so the reference measurement needs a pixel-based probe.

### Process (Priority 5), measured at rest
- Heading block: label, title, lead and CTA positions match (title y 120, lead y 213, CTA box y 208 on the reference).
- Steps: numerals and titles at the same y (339, 459, 580, 702 and titles 682, 802, 923, 1045). Icons 256×144 at numeral+167. Offsets measured, not guessed. Titles: 24px / 500 / 28.8px.
- Resolved in milestone 3 (below): the drift was the column entrance, not a text effect. The label x difference was a measurement error: the reference's marker is at x 40 and its label text at x 52, the same as ours.

### Process (milestone 3)
Reference inspection (DOM, Mode A and Mode B on the reference, 1440):
- Static layout: four columns of 340px at x 40, 380, 720, 1060. Column tops at 340, 460, 580 and 700 from the section top (the reference uses 120px steps, not the earlier 121/123). Each column has a 1px top rule, an 8px orange marker on its top-left corner, and a 1px vertical edge 486px long (x 40, 379, 719, 1059). Numerals start 32px below the column top; icons follow at 166px.
- The reference draws no full-height architectural lines in this band. Ours did (the shared grid). Removed.
- Entrance (only the four column wrappers animate; the heading, rules, numerals and text do not move on their own): opacity 0 → 1 and y 40px → 0, power4.out, settling about 0.88s after its start. Fitted to about 60 reference samples per run (two runs): power4.out (RMS 0.007 of the progress range) and the site standard curve (RMS 0.003); the duration is the measured settle time.
- Starts are about 125ms apart (reference starts at 24, 140, 258 and 393ms after the same scroll jump).
- Trigger: on desktop, one trigger point for all four columns (the reference's columns share one top, so the stagger is a delay). Reference: first column starts at scroll 9620 (column top at 84% of the viewport). Below 1200px the columns are stacked, and each column triggers at its own top (reference: 84 to 88% of the viewport, measured at 390px).
- Plays once. Scrolling back up and down again does nothing (reference and local).
- Hover: none on the columns on either site (no changes detected).
- Transition into Team: the reference section ends at 11345 (height 1305.6); ours 11342 (height 1304.6).

Implemented: `ProcessSteps.tsx` (client component, GSAP `matchMedia`): desktop uses the list as the trigger with a 0.125s stagger; below 1200px each column has its own trigger. The grid is removed from the Process section, the step tops are 120/240/360px, the numerals have a 32px top offset, and the edges are 486px long.

Measured after the change (1440 unless stated):
- Column start and settle times: local 835 / 951 / 1085 / 1202ms; reference 841 / 956 / 1091 / 1210ms (within about 15ms).
- Column tops: local 340 / 460 / 580 / 700 (reference 340 / 460 / 580 / 700 from the section top; the section top is 1.2px higher on our side, so child positions read 2px higher).
- Section height: 1304.6 (reference 1305.6). Section heights at 390, 768 and 1024: 2200.7 / 2065.2 / 1998.0 against 2201.0 / 2065.6 / 1998.4.
- Mobile (390): the reference columns are stacked with the same rule, edge and text positions (side-by-side in the evidence folder). The mobile section on our side starts 705px lower, because an upstream section is taller at this width. This is not a Process difference, and it goes to the responsive pass.
- E2E: homepage spec 25 passed. Console: no errors or warnings while scrolling the homepage.

Evidence (gitignored): `visual-audit/homepage/process/` (reference and local captures, the side-by-side at 390, the reference jump timeline).
Not checked: tablet 768 and 1024 entrance timing; reduced-motion rendering was tested only through the existing homepage spec; Process at 1920 and 1280.

### Section-by-section status after the cascade fix (homepage, 1440)
| Section | Top (ref / local) | Height (ref / local) | Status |
|---|---|---|---|
| Hero | 0 / 0 | 900 / 900 | Pending: crop, wordmark and ticker not re-measured |
| Stats (About) | 900 / 900 | 847 / 847 | Pending: headline wraps differently (reference breaks after "expertise."; ours after "One"). Stat values are CMS-provisional. |
| Events | 1747 / 1747 | 684 / 684 | Tabs, date row, title, description, link: within 1 px. Image is a CMS flyer on ours, a photo on the reference. |
| Featured Projects | 2431 / 2431 | 954 / 953 | Corrected (reveal verified) |
| Services | 5785 / 5784 | 4254 / 4254 | Copy, photo pin and "View All Services" within 1 px at 1440. Mobile (≤1199) not checked. |
| Process | 10039 / 10038 | 1306 / 1305 | Corrected (milestone 3) |
| Team | 11345 / 11342 | 1012 / 1010.8 | Spacing corrected (milestone 4). Grid absent (matches reference). Portrait crop and hover: no change on either site. "View the team" now the plain link (Round 5). |
| FAQ | 12357 / 12353 | 919 / 920 | Grid absent (matches). Accordion geometry corrected (milestone 4). "Ask a question" now the plain link (Round 5). |
| Careers | 13276 / 13272 | 597 / 597 | Layout corrected (milestone 4). Mobile photo zoom open. |
| Blog | 13873 / 13870 | 855 / 855.2 | Card row corrected (milestone 4). "All articles" now the plain link (Round 5). |
| Locations | 14728 / 14726 | 460 / 460 | Section top and height measured. Lines and columns: screenshot-only, not measured. "Get directions" links not yet measured. |
| Footer | 15188 / 15186 | — | Pending |

### Button style (corrected in Round 5)
Reference variants, measured on the reference DOM and on video frames or pixels:
- Filled CTA: label cell, 4px gap, 52px arrow cell. The label cell is a fixed width per instance: hero 242.7px (box 299px), Featured "View More Projects" 224px (box 280px), Process "Get in Touch" 284px (box 340px, white), footer 224px (box 280px, white). Arrow is the cta-arrow vector at 20px. Ink #222a35 (Process and footer: #0a0a0a). Hover: enter only, the label rises from 56px below and settles (fitted to reference frames, 440ms, cubic-bezier(0.25, 0.1, 0.2, 1); RMS 0.5px against the reference samples, the previous 525ms / 52px curve was about 6px off). Leave does nothing.
- Plain link with arrow: 23px box (2px padding), label 16px/600 in #0a0a0a, 6px gap, 18px arrow in #0a0a0a (cta-arrow-text.svg). Hover: enter only, the label starts 21px below and the arrow 20px above, about 625ms, cubic-bezier(0.3, 0.9, 0.3, 1). Leave does nothing.
- Icon carousel buttons: 40 x 40, radius 40px on the reference. Local 40 x 40, radius 50%, colours not yet compared.
- Footer "Subscribe" (orange, 210 x 56): no local equivalent. Memory says no newsletter backend, so not built.

Applied in Round 5 (shared `Button`, `variant="link"` for plain links):
| Location | Reference | Local now |
|---|---|---|
| Hero "Start a Project" (filled) | 299 x 52, label 242.7 | 299 x 52, label 242.7 (matched) |
| Featured "View More Projects" (filled) | 280 x 52, label 224 | 280 x 52, label 224 (matched) |
| Process "Get in Touch" (white) | 340 x 52, label 284 | 340 x 52, label 284 (matched) |
| About "More about us" (link) | 129 x 23 | 129 x 23, text and arrow positions match (matched) |
| Team "View the team" (link) | 128 x 23 | 128 x 23 (matched) |
| FAQ "Ask a question" (link) | 131 x 23 | 131 x 23 (matched) |
| Blog "All articles" (link) | 100 x 23 | 100 x 23 (matched) |

Pixel check (2x element screenshots at rest): "More about us" mean difference 0.33 out of 255. Hover curves sampled per frame: local and reference agree within about 1 px at each sampled time (filled and link).

Also applied: Services "View all services" is now the plain link in the inverse tone (white text, white arrow): 146 x 23 with the arrow at 128px, matching the reference. The Featured carousel buttons were a separate component: the disabled state is now #eeeeee with the arrow at half strength, and the enabled Next is pure black (measured on the reference). The local test data has one featured project, so Next is disabled locally and the enabled state cannot be compared here.

Open, not changed in this round:
- Services "View all services" (header link): resolved in milestone 3 (heading gap and list spacing now match the reference).
- The reference "View All Services" filled block at x 720, y 9867 is now built: 340 x 52, label 284, at (720, 9866) locally.
- Events "Read More »" on the Events page list: still a span (milestone 7, inner page).
- Locations "Get directions": styled separately (milestone 5).
- Footer "Subscribe" (orange, 210 x 56): no backend, so not built.
- The Featured and Process hover curves were not measured separately; they share the filled rule.

### Architectural grid (milestone 3 to 5, 1440)
Method: every vertical 1px element (DOM scan, both sites), then rendered pixels at each band (full-page captures, sampled per row). Results per band:

| Band | Reference lines | Ours before | Change |
|---|---|---|---|
| Hero (0 to 900) | Present in the DOM, behind the photograph (not visible) | none | none (matches) |
| About (900 to 1747) | 40, 379.8, 719.5, 1059.3, 1399 at #e3e3e3 | same x, 230 grey | colour left at 230 (3 levels) |
| Events (1747 to 2431) | none | none | matches |
| Featured (2431 to 3386) and reveal | 5 lines, visible | same x, ends 2px short | matches; ends 2px short |
| Services (5785 to 10039) | outer lines only (40 and 1399); inner lines hidden | all five visible | `frame` variant: outer lines only (inner page also hides them on the reference) |
| Process (10039 to 11345) | none (column edges only) | full-height grid | removed |
| Team, FAQ, Careers | none | none | matches |
| Blog (13873 to 14727) | 5 lines | same x | matches (1.6px) |
| Offices (14727 to 15187) | 5 lines | same x | matches (1px) |
| Footer CTA row | one line at 705, from the footer top | three lines (380, 706, 1033): the `.ctaLines` rule never matched | `footer-split` variant: centre line only |
| Footer nav row (15784 to 16267) | 359, 705, 1050 | 380, 706, 1033 | footer lines use the page width: 360, 705.6, 1051.2 (within 1px) |
| Footer bottom row | none | lines at 380, 706, 1033 | removed |

Residual: the Services photograph covers the 1399 line (the stage is 680px, the reference's is 679px). Colour differences are 2 to 3 levels in About and Offices. Not changed.
Line geometry from the DOM is recorded in `visual-audit/homepage/grid/` (gitignored), with the full-page captures.

### Services (milestone 3)
Measured at 1440 against the reference DOM (section top 5785 reference, 5784 local; height 4254 both):
- Heading: label, title and intro use Poppins (reference). Title tracking -1.2px, intro and label as the reference. Copy positions: heading 5948 (ref 5949), intro 6036 (6037), list 6187, numbers and titles 6460/6497 (6459/6496), summaries 6561 (6560), capabilities 6655 (6654), "View all services" 6085 (6086). All within 1 px.
- Summary widths differ per block on the reference (580, 495, 539, 530 px). Each reproduces the reference line breaks (3, 4, 3 and 3 lines). The inner Services page keeps its default width.
- Photos: the reference uses a sticky stack. Each photo slides up over the previous one at 1:1 scroll and pins at the top; the last one leaves at about 9787 on both sites. Local frames match the reference per block (diagonal pixel differences 24 to 34, including the reference's "Made in Framer" badge and the header overlay). Implemented with `position: sticky` frames in a 4500px stage; the sticky frame wraps a relative container for `next/image fill`.
- Filled "View All Services" under the list: 340 x 52, label 284 (#f6f6f6 button, #222a35 text), at (720, 9866) against the reference's (720, 9867). Hover follows the shared filled rule.
- Hover on the reference: photo, title and "Read More" show no change on hover or leave. Local has no hover rule on these elements (code check only; not re-measured by Mode B).
- Font check: Poppins for label, heading, intro and aside; Inter for numbers, titles, summaries, capabilities, "Read More", and the filled CTA label.
- Not checked: mobile and tablet layouts (below 1200 the stage is hidden and the photos sit inline in the list), the 1199/1200 transition, Services at 1920, 1280, 1024, 768, 390 and 320, the Process section's entrance motion, and sticky behaviour under reverse scrolling.
- Verified: typecheck, lint, homepage E2E (25 passed, all three projects), next/image warning on the sticky frames fixed (wrapper), fixture reinstalled.

### Events (milestone 2)
Measured with the same probe on both sites (1440, section top 1747, reveals settled):
- Tabs: the reference text sits at 305 and the tab row was at 328 (23 px low). The reference tab boxes are 8px padding with a 12px gap, a 2px underline under each tab (blue when selected, #eeeeee otherwise), and a 2px #f6f6f6 rule at 338. Inactive tabs are #4d4d4d. Now matched.
- Date and event row: the row was 23 px low because the 524px photo stretched the first grid row. The first row now sizes to the copy and the second row takes the rest. Day and category at 357, title at 391, description at 449, link box at 549 (23 px tall, 117 px wide): all within 1 px.
- Category: the reference shows "EXHIBITION · USA" in capitals. Applied as CSS uppercase; the stored text is unchanged.
- Title colour #222a35. Description max-width 560px, which reproduces the reference wrap ("…education," then "and AEC automation solutions…").
- Status line ("Past event") 8px below the month (reference 447, ours 446).
- "Event details": now the shared plain link (`Button variant="link"`, 117 x 23, arrow 18px), text #222a35. It points to `/events/<id>`, which has no route, so it renders as a non-clickable span. Pointing it at `/events` would link to the unapproved Events page, which is active in the page manifest.
- Architectural lines: the reference band has none, so the Events section no longer renders them.
- Data differences, not changed: the photo is the CMS flyer (`/assets/events/aia-florida-2026.webp`) against the reference photo, and the "Follow us on Instagram" box is missing because the test settings have no Instagram link (it is data-driven).
- Mobile (390): stacks correctly, no overlap. Reference lead type is larger at this width and its photo was still a lazy placeholder in the capture. Not fixed; milestone 6.
- Not measured: tablet widths (the 1199 and below rules were not changed beyond the grid row reset), hover on the link (shared rule, see Button style), tab keyboard focus ring.
- Verified: typecheck, lint, homepage E2E (25 passed), fixture reinstalled after the run.

### Not verified this round
Header, menu, footer, inner pages, responsive breakpoints, page transitions, the Services pin, Team and FAQ interactions, Blog and Events image effects, backend tests, production build checks.

## Round 11: Services hero, ecosystem, photo stage, industries, offices (2026-12-18)

Scope: the Services page only (the brief's Tasks 1 to 8), with the homepage showcase as a regression check. Full detail, numbers and open items are in `SERVICES-VISUAL-MOTION-AUDIT.md`.

Commits (not merged): `97cb9a1` hero load and title fit, `f2b27e0` ecosystem reveal timing and logo, `383f4d8` industries geometry, `6a0a480` offices label, `d47a2c7` showcase inline inset at 1199 and below (shared with the homepage), `fa4862e` hero title scale and CTA width, `6b66c10` showcase probe.

Measured and corrected:
- Hero: title box scales with the viewport (12.85vw; 185 px at 1440, where glyphs were already matched); CTA width 25vw - 20px, right-aligned, full width below 1200 (opt-in `ctaFluid`, Services only). Photo scale and the warm-load timeline match within 1 to 2 px from 600 ms.
- Ecosystem reveal: logo first (about 150 ms), panel from about 180 ms over 0.35 s with a 0.2 s delay, exit 0.15 s. Measured from 25 fps video of two cards. Reduced-motion rule now covers the hover and focus transitions.
- Showcase: all nine transitions match at 0/25/50/75/100 % (incoming top 889, 664, 439, 214, 0 against 888, 663, 438, 213, 0); entry and pin offsets identical.
- Industries: photos 328 x 421 on a 412 px pitch, captions 30 px from the photo bottom; names match to the pixel. No hover effect on either site.
- Offices: the Services-only top padding is 133 px (was 184), so the OFFICES label is at 12836 as on the reference. Footer still 11 px lower (shared frame height; decision open).
- Inline photos at 1199 and below: 21 px inset (was 20); matches reference on Services and homepage.

Checks: typecheck and lint pass; Services and homepage E2E 28 of 28 on the dev target and 28 of 28 on the production target (after rebuilding the frontend with `BACKEND_URL` set); production build passes; zero console errors or warnings on `/services` and `/` at 1440 and 390.

Open (see the Services doc): cold, refresh and back/forward hero timing; Our Work hover roll; ecosystem keyboard, touch and rapid movement; Industries overlay strength; footer and frame height below 1200; header; recordings at 60 fps; the uncommitted `backend/tests/visual-audit/reference-content.ts` (origin not confirmed).

### Closing pass (commit `de15923`, accepted)

Accepted by the owner. Layouts, animations and interactions in `de15923` are preserved; no further Services page changes until the final visual audit. Hero cold, refresh and upward photo transitions are now measured (see the Services doc). Added: ecosystem translucency (rest 0.6 to 1 over 0.5 s), Services-only hero text inset at 430, 600 and 820 px (reference 15, 26, 17 px). Scratch recordings are kept until the final audit is approved.

## Round 12: Project Delivery page (2026-12-18)

Scope: the Project Delivery page only. Full numbers, accepted differences and open items are in `PROJECT-DELIVERY-VISUAL-MOTION-AUDIT.md`. Services was not changed; `PageHero` and `Reveal` changed only through opt-in props with unchanged defaults.

Matched to the reference (1440, dev server): hero heading box and intro top; hero parallax at 0.4 times scroll; flat shade 0.36 (brightness ratio 0.646); all six delivery row image tops (362 px high); the engagement heading, intro, document height (6789) and card x positions within 1 px from 3500 to 4800; portrait within 19 px from 3600 to 4200; the Get in Touch button within 4 px.

Accepted or open (recorded, not changed):
- Header: the reference header is position relative and sits at -53 px for scroll 0 to 421 on all four reference pages. Treated as site-wide Framer behaviour; the shared header is not changed.
- Offices: UAE and USA labels 41 px higher and footer Back to top 55 px higher than the reference. Same shared 460 px frame decision as backlog B2.
- Reveal finish about 150 ms shorter than the reference; trigger about 90 px earlier.
- Card description font: Golos Text on the reference, Inter locally (fonts restricted to Poppins and Inter).
- Tablet and mobile document height longer than the reference, mainly because the approved unique copy replaces the repeated copy.
- Mobile engagement: heading to first card 37 px longer, intro six lines vs five.
- Band-edge slivers at 430, 600 and 769 to 800 px (shared band edges kept for Services).

Checks: typecheck and ESLint pass. Dev E2E 39 of 39 (Project Delivery, Services, homepage, About). Production build passes with the test API on 5100 during the build (seeded `bimgrafx_test` only). Production E2E (`E2E_TARGET=production`) on the same four specs: 39 of 39 passed, 3.5 minutes.

Process note: the production build script saved the wrapper shell PID instead of the node PID, so the first `kill` left the test API (`node dist/server.js`, started by this round) running. It was stopped by its PID (71529) before the E2E run. Future scripts should save `$!` from a direct `node` launch.

## Round 13: About page completion (brief 233d, About)

Scope: About and the new leader biography page. Round 9's open items are in the table below.

Changed:
- **Leader biography page** `/team/[slug]` (new). Typed data in `content/website/leaders.ts` (only Bhanu G has approved biography text, copied from the reference's inner team page). Only Bhanu's card on About and on the homepage links to it; the other leaders are not links. Unknown slugs are a real 404. `noindex` like the rest of About until approval. Layout measured against the reference at 1440: heading 796, portrait 983 (340 x 425), name 1010, role 1058, bio 1102 and 1234 (reference 1237), Offices label 1632 (reference 1632), page height 3346 (reference 3342). Team hero photo: `public/assets/about/team/team-hero.jpg`, downloaded from the reference (2048 x 1326).
- **Story statement.** The words lost their spaces (the space sat inside each `inline-block` word span). Fixed. The statement fills columns 2 to 4 (1020 px at 1440, 1380 px at 1920), as the reference does, instead of a fixed 1000 px. Body 750 px. Measured: the statement box and the body box match the reference exactly at 1440 and 1920.
- **Journey** now lines up at 1920 (1720) and 1024 (1190 against 1189). Vision's "Building better" heading matches at 1920 (2548) and 1024 (1876).

Still open or accepted:
- Leader captions below 1200 px stay (brief: keep names and roles on mobile). The reference shows none, so the Team section is 211 px taller at 1024.
- Below 1200 the reference's page continues with no footer text; this site renders its footer, so the page is about 2100 px taller at 1024. Footer decision, not About.
- Vision's "Mission" heading is 31 px lower at 1920 and 19 px lower at 1024. Not diagnosed.
- Accordion height timing: the reference grows Mission from 665 to 804 px in about 0.4 s; local uses 350 ms. Not re-measured.
- Offices block at 1920 sits about 160 px lower than the reference (shared frame; same decision as backlog B2).
- Mobile Journey: the reference shows no previous and next controls at 390 px and its heading sits flush left. Kept the controls (brief) and the 20 px inset. Recorded as a difference.
- Story body wraps "small-" at the end of line 2 at 1920; the reference wraps before "small-scale". Same width, different break. Not changed.
- The team hero shade (0.18) is not measured against the reference.

## Final website audit backlog

Items the owner asked to record for the final visual audit. None is blocking the Project Delivery page.

| # | Item | Measured now | Needed to close |
|---|---|---|---|
| B1 | Mobile ServiceShowcase pitch | Local 900 px per photo; reference 844 px at 390 px wide (equals viewport height). 56 px per service, about 500 px over nine photos. Shared with the homepage | Decide fixed or viewport-based pitch; then verify the nine transitions at 390 and 768 px, both sites and both scroll directions |
| B2 | Mobile Offices and footer positions | Offices label 16004 vs 16047 at 1199 (43 px); 15948 vs 15993 at 390 (45 px); footer follows. Desktop footer 11 px lower, separate decision (460 px shared frame) | Compare at 390, 768 and 1199 after B1 is decided, since the showcase height moves these |
| B3 | Production navigation speed | Client navigation to Services: reference first frame 116 ms; local 419 to 435 ms on the dev server | Rebuild production (`BACKEND_URL` set, API running) and rerun `hero-timeline.mjs --mode nav` for both sites |
| B4 | Hero shade overlay timing | Reference overlay rises 0 to 0.6 with the entrance; local gradient is constant. The probe reads the wrong element, so no timeline exists | Fix the shade selector in `hero-timeline.mjs`, record both sites, then decide whether the local overlay should animate |
| B5 | Production build and E2E regression | Last production E2E 28 of 28 was before `de15923`. Dev E2E 28 of 28 and typecheck and lint pass after it | Build with `NEXT_DIST_DIR=.next-prod BACKEND_URL=http://127.0.0.1:5100` with the test API running; run the production E2E target; record results |

Scratch recordings and measurement outputs stay in `/private/tmp/claude-501/s/780756726310/scratchpad/` until the final audit is approved.
