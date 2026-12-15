# Visual comparison: Framer reference and localhost

Written for: the developers and the client review of the homepage hero and header.

Reference: https://bimgrafxv2.framer.website/version-2
Localhost: `next start` on the production build (`NEXT_DIST_DIR=.next-build`), homepage only.

## Method

- Same viewport width and height for both sites: 900px tall at 1920, 1440, 1280, 1200, 1024, 768, 390 and 320px.
- Chromium through Playwright, device scale 1, no reduced motion. Waited 6 seconds after load so the intro finishes before measuring.
- Measured with DOM rects (`getBoundingClientRect`), text-range rects, and computed styles (font, size, weight, letter-spacing, colour, background, padding, margin).
- Screenshots and measurement output are kept locally, not committed, because they show the client's site.
- Scope of this round: header, hero (wordmark, description, CTA, ticker), menu toggle, and the intro's target. The footer, office locations, the nav flyout panel and the brand strip were not measured in this round (see section 4).

## 1. Corrections made

| Item | Before (localhost) | Reference | After (localhost) |
| --- | --- | --- | --- |
| Hero wordmark width, 1440 | 672px (capped at 673px) | 680px | 680px |
| Hero wordmark width, 1920 | 673px (capped) | 920px | 920px |
| Hero wordmark top, below 1200px | 120px | 100px | 100px |
| Hero description font weight | 400 | 500 | 500 |
| Hero description width | 672px at 1440, 673px at 1920 | 520px | 520px |
| Hero description top, 1440 | 344px (no gap under the wordmark) | 353px | 353px |
| Menu label font, 1440 | Poppins 16px 400 | Inter 14px 500, −0.04em | Inter 14px 500, −0.04em |
| Menu label font, 390 | Poppins 16px 400 | Inter 13px 500 | Inter 13px 500 |
| Menu label x, 1440 / 390 | 1326 / 296 | 1341 / 314 | 1341 / 314 |
| Menu icon | 24px, at x 1376 | 12px, at x 1385 (1440) | 12px, at x 1385 (1440) |
| Hero CTA button, 1440 | 190px wide, at x 1154 | 299px wide, at x 1101 | 299px wide, at x 1102 |
| Hero CTA label x, 1440 / 1920 | 1174 / 1654 | 1121 / 1495 | 1122 / 1495 |
| Ticker, 1440 | x 354, width 738 | x 351 (at 1425 hero width), width 738 | x 354, width 734 |

Notes on how the fixes were made:

- The description's margin and weight were being overridden: the global reset sets `margin: 0` on paragraphs and `font: inherit` on buttons, with the same specificity as our class. The rules now use a higher specificity (`.content .description`, `.menu .toggle`). No `!important`.
- The wordmark width is now half the container at 1200px and up, and the full container below. It was capped at 673px, which is why it was narrow above 1440px.
- The intro reads the wordmark's position at run time (`data-intro-target`), so its end point follows the new layout. The intro code itself was not changed. After 6 seconds the intro layer is gone and the wordmark sits at the reference position.
- The CTA's left edge fits 77.78% of the viewport plus 2px across 1200 to 1920px (measured at 1200, 1280, 1440 and 1920; each within 1px). It is a fitted formula, not a grid line.

## 2. Remaining differences

| Area | Difference | Why it is not fixed |
| --- | --- | --- |
| Hero CTA below 1200px | Localhost shows the CTA in the bottom row at 1024, 768, 390 and 320. The reference shows no CTA at those widths. | Removing a call to action is a product decision. Left in place; needs a decision. |
| Hero stat block | The reference has an "80+ Clients trust us to shape their dreams." block at the bottom left. Localhost does not have it. | It contains a client count. The brief forbids invented client counts. Needs the client's approved copy. |
| Menu icon artwork | The reference icon is a boxed plus. Localhost uses the plain plus from the exported SVG, now at the reference size and position. | Needs the reference icon exported from the sprite, not redrawn. |
| CTA arrow cell | The reference shows the arrow block as a visibly separate cell. Localhost draws one flat background. | The reference cell colour was not sampled. |
| Menu label vertical position | Localhost label top at 22px, reference at 25px (the visible copy in the reference's roll animation). | About 3px. Not adjusted until the roll animation is matched. |
| Header background | DOM measurement of the reference's fixed header reads transparent. Earlier notes record `rgba(0,0,0,0.4)`. The screenshot top band looks darker on the reference. | The two sources disagree. Needs a pixel sample of the reference band. |
| Breakpoints 768 to 1024 | The menu label changes from 13px to 14px at 1024px. The reference is 14px at 1024 and 13px at 768. | The switch point between 768 and 1024 was not measured. |
| Ticker at other widths | Only 1440 and 1425 were compared. | Not measured at 1920, 1280 or 390 in this round. |
| Architectural grid lines | The grid lines were not re-measured in this round. The previous values (40, 376, 712, 1048, 1384 at 1440) were not re-verified. | Out of scope for the measured changes here. |
| Footer, office locations, nav flyout, brand strip | Not measured in this round. | Not started. |
| Layout system | Not converted to one CSS Grid and custom-property system. The hero uses the existing page-padding variable and the new fixed rules. | Not started. |

## 3. Sizes that match the reference now

At 1920, 1440, 1280 and 1200: wordmark (x 40, y 120, width 50% of the container, height from its aspect ratio), description (x 40, width 520, Poppins 500 20/26px, −0.03em), menu label (Inter 14px 500), menu icon (1440: x 1385, 12px).

At 1024, 768, 390 and 320: wordmark (x 20 or 21, y 100, full container width), description (x 20, width 520 or the container), menu label (13px or 14px, right aligned).

## 4. Not verified in this round

- The footer and the office locations section, the nav flyout (width, photo crop, columns, social spacing), and the brand strip. These need their own measurement pass.
- The architectural grid lines at each width and the rule that lines stop at image sections.
- Keyboard and reduced-motion checks for the changed menu toggle (the Playwright suite covers the mobile menu open and navigation).
