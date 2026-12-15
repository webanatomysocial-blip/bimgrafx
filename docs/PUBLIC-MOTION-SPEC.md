# Public website motion specification

Values come from the code. Confirmed values are marked. Provisional values are marked as such. Anything not verified in the reference is listed under "Unverified".

## 1. Homepage intro (`components/website/home/HomepageIntro`)

One GSAP timeline, one set of values, in `introTiming`. The source is the file itself.

| Stage | Start (s) | Duration (s) | Property | Values | Status |
| --- | --- | --- | --- | --- | --- |
| 1. Lines | 0.0 | 0.5 | Grid wrapper `scaleY` (origin top) | 0 to 1 | Provisional |
| 2. Wordmark in | 0.5 | 1.0 | Wordmark `opacity` | 0 to 1 (grey to black by reduced opacity) | Provisional |
| 3. Move left | 1.5 | 1.0 | Wordmark `x` | centre to hero left edge (40 px at 1440) | Provisional |
| 4. Settle | 2.5 | 1.0 | Wordmark `y` and `scale` | centre to hero top (119.97 px at 1440); scale 1.5 to 1 | Provisional |
| 5. Retract | 3.5 | 1.0 | White layer `yPercent` | 0 to -100 (layer and its grid retract together) | Provisional |
| 6. Colour | 4.5 | 0.5 | Black layer `opacity` to 0; white layer `opacity` to 1 | aligned at the same rect | Provisional |
| End | 5.0 | | overlay removed, scroll unlocked | | |

- Easing: `power2.inOut` for every tween. No elastic, bounce or overshoot.
- Start scale of the wordmark: 1.5, centred in the viewport.
- The target is measured from `[data-intro-target]`, the hero wordmark, at run time. No desktop coordinates are hard-coded.

### Behaviour

- Plays on a fresh load of the homepage. A client navigation back to `/` does not replay it (module flag `introFinished`).
- Strict Mode: a re-run restarts the timeline. Cleanup kills the timeline and clears the fallback. The scroll lock is released if the intro has not finished.
- Scroll lock: `data-intro-lock` on `<html>`, plus `bgx:intro-start` and `bgx:intro-end` events. `SmoothScroll` stops and starts the Lenis instance on those events. Lenis created during the intro starts stopped.
- Bounded fallback, two levels: (a) a JavaScript timeout at the timeline length plus 3 s, (b) a CSS animation that sets `visibility: hidden` after 8 s, which works even if JavaScript never runs.
- Reduced motion: the overlay is not rendered, no lock is set, and the hero is shown at once. A CSS `display: none` covers the case before hydration.
- The overlay is server-rendered as a white layer, so the first paint is white rather than the page.
- No hydration mismatch: the component only changes state after mount, and the overlay's markup is the same on the server and the client.

### Measured (production build, 1440 px)

- Wordmark at the start of stage 3: x 208; at the end of stage 4: x 40, y 119.97, scale 1.
- Layer at the end of stage 5: `translateY(-900px)`.
- Overlay removed about 5.2 s after load. Lock released with it.

## 2. Hero

- Photo fills the hero (`object-fit: cover`), with no motion.
- The hero client ticker moves. Verified on the reference: 20px/s to the left, linear, no pause on hover, seamless loop. Here: two identical sets, 786px loop, 39.3s, `translate3d`. Reduced motion stops it and shows a static row that can be scrolled.
- The CTA uses the existing `Button`. Hover is static: measured on the reference (no background, label colour, arrow transform or running animation change).

## 3. Menu panel (`SiteMenu`)

- Opens and closes with an opacity and transform transition over `--bgx-duration-base` (400 ms, provisional) and `--bgx-ease-standard`.
- Reduced motion disables the transition.
- The toggle icon does not animate. The reference open state was not verified.

Unverified: the reference open and close timing, and whether it uses height, clip-path, scale or opacity. Headless recordings could not measure this reliably.

## 4. Footer

- No footer motion is built. The brief asked for a natural transition and reveal, but the reference's footer motion was not verified, so no motion is shipped. The footer stays in normal flow with no pinning or parallax.
- Back to top: `bgx:scroll-top` event, handled by `SmoothScroll` with `lenis.scrollTo(0)`. Without Lenis (reduced motion) it uses a native jump.
- Brand strip: static. No marquee or carousel, since the reference's motion was not verified.

## 5. Architectural grid

- Column lines are static. They do not animate, except as part of the intro (stage 1 and the layer retract).
- Light variant: `rgb(0 0 0 / 0.06)` (provisional). Dark variant: `rgb(255 255 255 / 0.06)` (provisional).
- Lines sit at 0, 25, 50, 75 and 100% of the content width, inside the page padding.
- Placement rule: solid sections only (intro layer, white office section, dark footer bands). Never over a photo, a video or an image CTA. The hero has no grid.

## 6. Confirmed and provisional

| Value | Status |
| --- | --- |
| Header height 56 px, background `rgb(0 0 0 / 0.4)` | Confirmed (reference) |
| Logo 124 x 29, top 19 px | Confirmed (reference) |
| Footer divider x positions 40, 376, 712, 1048, 1384 (1440 px) | Confirmed (reference) |
| Hero wordmark 673 px at x 40, y 120 (1440 px) | Confirmed (reference) |
| Client row y about 811 to 860; CTA 808 to 860 (1440 px) | Confirmed (reference) |
| Intro timing and easing | Provisional |
| Grid line colours | Provisional |
| Menu open and close duration | Provisional |
| Footer divider colour `rgb(255 255 255 / 0.16)` | Provisional |
| Brand strip background `#eeeeee` | Verified (sampled from the reference footer; was `#efefef`) |

## 7. Deviations from the brief

- The hero ticker is built from the verified values above. The width is capped at narrow desktop widths (1200 to 1425px) so the row never runs under the CTA.
- The footer has no reveal or motion, because the reference's footer motion could not be verified.
- The intro runs 5.0 s, plus the last frame. The brief's guidance (0 to 4.5 s) was a provisional sketch, and the stages follow it with the handoff at 4.5 s.
