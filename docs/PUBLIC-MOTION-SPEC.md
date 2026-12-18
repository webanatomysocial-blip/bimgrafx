# Public website motion specification

Values come from the code. Confirmed values are marked. Provisional values are marked as such. Anything not verified in the reference is listed under "Unverified".

## 1. Hero intro (`components/website/home/Hero/HeroIntro`)

This replaces the site-wide `HomepageIntro` overlay, which was removed in `a053f3d`. The intro covers only the hero and runs once per fresh load of `/`. One GSAP timeline, values in `heroIntroTiming`. The source is the file itself.

| Stage | Start (s) | Duration (s) | Property | Values | Status |
| --- | --- | --- | --- | --- | --- |
| 1. Mark in | 0.0 | 0.45 | Black wordmark `opacity` (power1.out) | 0 to 1, at the centre of the hero | Provisional |
| 2. Glide | 0.45 | 0.55 | Wordmark `x` and `y` | centre to the hero position (x 40, y 120 at 1440) | Provisional |
| 3. Wipe | 1.0 | 0.6 | White layer `yPercent` 0 to -100; wordmark black to white (power1.inOut) | Layer retracts upward while the mark turns white | Provisional |
| 4. Reveal | 1.8 | 0.4 | Navbar (via `data-intro-done`); subtitle, CTA and client row `opacity`; copy `y` 24 to 0 | | Provisional |
| End | about 2.2 | | Lock released, `bgx:intro-end` dispatched | | |

- Easing: `power2.inOut` by default. Mark in, colour and reveal use the easings in the code.
- Start and end positions are measured at run time from `[data-intro-target]`, relative to the hero. No desktop coordinates are hard-coded.
- The reference intro was measured at about 5 s in an earlier round (see `docs/VISUAL-AUDIT-PROGRESS.md`). The brief asks for about 2.2 s. The brief timing is implemented; the client should confirm.

### Behaviour

- Plays once per fresh load. A client navigation back to `/` skips it (module flag `introFinished`).
- Scroll lock: `data-intro-lock` on `<html>` while it runs, with `bgx:intro-start` and `bgx:intro-end`. `SmoothScroll` stops and starts Lenis on those events.
- The navbar is hidden by a CSS rule until `data-intro-done` is set at 1.8 s. A CSS fallback reveals it after 8 s even if JavaScript never runs.
- Bounded: a JavaScript timeout at the timeline length plus 3 s ends the intro.
- Cleanup: if the component unmounts before the end (route change, or React Strict Mode in development), the navbar is shown and the lock is released. The next mount plays again.
- Reduced motion: no timeline and no lock. The intro ends at once and the hero is shown.

### Measured (1440 px)

- Development build: the mark ends at x 40, y 120. The white layer is at `translateY(-900px)` by 1.8 to 2.0 s. The copy fades in from 1.8 to 2.2 s.
- Strict Mode in development runs the cleanup early, so the navbar reveal can happen about 0.44 s in. This is a development-only effect.
- Production build: the intro tests pass in the production run (46 of 46). The production navbar timing has not been measured separately.

## 2. Hero

- Photo fills the hero (`object-fit: cover`), with no motion.
- The hero client ticker moves. Verified on the reference: 20px/s to the left, linear, no pause on hover, seamless loop. Here: two identical sets, 786px loop, 39.3s, `translate3d`. Reduced motion stops it and shows a static row that can be scrolled.
- The CTA uses the shared split `Button` (round 7). On hover the label rolls up and the arrow rolls down by 56px (a 52px box plus a 4px gap) over 380ms with cubic-bezier(0.22, 1, 0.36, 1). It reverses on leave. The copy is identical, so the resting look is unchanged. The reference measured an enter-only roll at 440ms (round 5). See §8.

## 3. Menu panel (`SiteMenu`)

- The panel sits 54 px below the header (`top: calc(100% - 2px)`).
- The whole panel moves as one element. On open it goes from `translateX(250px)` to 0 and from opacity 0 to 1, over `--bgx-duration-menu` (600 ms) with `--bgx-ease-menu-open`. On close it moves slightly right and fades with `--bgx-ease-menu-close`. The reference uses the same two properties; the curves are fitted to its frames (open RMS 0.003, close RMS 0.004). There is no background animation, scale, bounce or stagger.
- Visibility is part of the transition, so a closed panel cannot be clicked.
- A reversal during a transition starts from the current position, so rapid open and close stay smooth.
- The panel has `overflow: hidden`, so the slide does not cause horizontal scroll.
- Reduced motion removes the panel movement and the plus turn.
- The toggle plus turns on hover and on open; its timings are in §8.

## 3a. Page transition (proposed, not in the reference)

The reference has no page transition. A Framer probe clicked "Who we are" at 1440 px. The URL changed in about 29 ms, and no overlay or curtain appeared in the sampled frames. The curtain below is a proposal for the client to approve or drop. It is labelled as such in the code.

- Component: `components/website/transitions/PageTransitionProvider.tsx` and `PageTransition.module.css`. It is mounted in the website layout, inside `SmoothScroll`.
- Trigger: a same-origin left click on an `<a>` with no modifier key, no `target` other than `_self`, no `download`, and no `data-no-transition`. Everything else keeps the browser's own behaviour.
- Sequence: the curtain covers the page (`transitionTiming.cover` = 350 ms, ease-in-out, scaleY 0 to 1 from the bottom). The router pushes the new URL. The curtain lifts from the top (`transitionTiming.reveal` = 450 ms, ease-standard). Focus moves to `#main`.
- Lenis stops while the curtain is shown (`bgx:transition-start` / `bgx:transition-end` events) and starts again after it lifts.
- Rapid clicks: a second click while the curtain is busy does nothing.
- Safety timer: if the route change never reports back, the curtain is cleared after `transitionTiming.recovery` = 8000 ms.
- Reduced motion: no curtain. The click still navigates inside the app with `router.push`, so there is no full page reload.
- Z-index: `--bgx-z-transition` (90), above the header (50), menu (60) and intro (80). The intro runs once on first load and does not replay on client navigation, so the two never overlap in practice.

Tests: `e2e/tests/transitions.spec.ts`.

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
| Menu panel open and close (600 ms, fitted curves) | Matched to reference frames. Local open starts about 50 ms earlier (see VISUAL-AUDIT-PROGRESS, Round 6) |
| Page transition timings 350 / 450 / 8000 ms | Proposed, not in reference |
| Footer divider colour `rgb(255 255 255 / 0.16)` | Provisional |
| Brand strip background `#eeeeee` | Verified (sampled from the reference footer; was `#efefef`) |

## 7. Deviations from the brief

- The hero ticker is built from the verified values above. The width is capped at narrow desktop widths (1200 to 1425px) so the row never runs under the CTA.
- The footer has no reveal or motion, because the reference's footer motion could not be verified.
- The intro runs 5.0 s, plus the last frame. The brief's guidance (0 to 4.5 s) was a provisional sketch, and the stages follow it with the handoff at 4.5 s.

## 8. Global hover interactions (round 5, CTA updated in round 7)

Method: a per-frame probe of computed style and box geometry for each element, run on the Framer reference and on localhost at 1440 px, plus crops before, during and after hover. Values are from the probe unless marked otherwise. A DOM probe can miss changes made outside the probed element, so pixel crops were used as a second check.

| Element | Reference | Localhost | Status |
| --- | --- | --- | --- |
| "Start a Project" and footer "Get in Touch" | Label rolls up 56px, about 440ms, cubic-bezier(0.25, 0.1, 0.2, 1). Copy identical. Enter only; no roll back on leave. | 808 to 752px and 423.8 to 367.8px, about 450ms | Matched in round 5. Superseded in round 7 by the split roll below (deliberate deviation). |
| "Get directions" | Text and arrow roll up 21px, about 450ms | 90.2 to 69.2px | Matches |
| Menu link (header and mobile list) | Label rolls up 20px in about 291ms, cubic-bezier(0.29, 0.9, 0.28, 1). Did not reverse on pointer exit in 5 of 6 runs | Box 22px, label rolls 20px in 291ms, reverses on exit | Geometry and timing match. Reverse on exit differs (REFERENCE-GLOBAL-COMPONENTS §14) |
| Boxed plus (menu toggle) | Hover turns the plus 90 degrees in about 300ms, cubic-bezier(0.44, 0, 0.56, 1). Open state is a cross (-45 degrees). Closing dips to about -38.5 degrees at about 125ms, then reaches -90 degrees at about 415ms | Same curve and timings. Hover does nothing while open. Close is a 415ms keyframe with the dip at 30% | Matches |
| Menu email (hover) | Colour 255 to #8a8a8a in about 200ms, cubic-bezier(0.45, 0, 0.55, 1), reverses on leave | Same curve and duration, reverses on leave | Matches within a few frames |
| Footer navigation links | Underline on hover, no colour change, no transition | Underline on hover (pixel check), no colour change | Matches. Timing is instant, as in the reference |
| Footer social text links | Not measured directly. Hover changes pixels | Underline, same as the nav | Inferred from the nav. Verify in a browser |
| Header logo | No change | No change | Matches (static) |
| Menu label text | No change | No change | Matches (static) |
| Back to top | No change | No change | Matches (static) |
| Footer brand logos and service text | No change (service text is not a link) | Not a link | Matches (static) |
| Events section social icon (24px) | Pixel change, but the DOM probe found no style change | Not built here | Not verified. Not implemented |

Keyboard focus: the same roll and underline apply on `:focus-visible`, and the plus turns on focus too. The reference's keyboard focus states were not measured, so these mirror the hover state.

Not verified: whether the events social icon has a hover effect. The menu-link duration is now fitted (291ms). The reference's link reverse on pointer exit could not be reproduced (REFERENCE-GLOBAL-COMPONENTS §14).


## 9. Homepage sections

Implemented in `frontend/src/components/website/home/` and `services/ServiceShowcase/`. Reduced motion is respected in each one.

| Element | Behaviour | Where | Check |
| --- | --- | --- | --- |
| About statistics | Static. Each figure shows its final value from the first paint; nothing counts up. The reference does the same: its figure text stays at the final value while the tile scrolls in (checked per frame). | `HomeAbout/HomeStatistics.tsx` | `homepage.spec.ts`: final figures on scroll, and final values with reduced motion |
| Featured Mosque reveal | The lead project's cover opens from a centred window (`inset(25.58% 26.73%)`) to full bleed, scrubbed across the scroll. Eased with `power3.inOut`. | `HomeFeaturedProjects/ProjectReveal.tsx` | Pin height measured against the reference: 2400 px at 1440 (900 px stage, 1500 px scroll), 1800 px at 1024 and about 1860 px at 768 and 390 (900 px scroll). Reduced motion shows the full photo. |
| Services photo | Desktop: the photo stays pinned and changes to the service whose block crosses the middle of the viewport. There is no animation between photos. Below 1200px each service is a full-width 900 px block with the photo behind the copy. | `services/ServiceShowcase/ServiceShowcase.tsx` (shared with the Services page) | IntersectionObserver with a 45% top and bottom margin |
| Events tabs | Switching a tab changes the event shown for that status. | `HomeEvents/HomeEventsTabs.tsx` | `homepage.spec.ts`: the tabs filter by status |
| FAQ | The first answer is open at load. A click on a second question opens it. | `HomeFaq/` | `homepage.spec.ts`: first open, second click opens |
| Blog images | Hover: the image scales to 1.1 over 0.96s, standard ease (`--bgx-ease-standard`). The reference starts about 130ms in and ends about 880ms. Date and title do not change. | `home/HomeBlog/HomeBlog.module.css` | Measured on hover: start 119ms, end 1010ms, scale 1.1 |
| Team and Blog headings | Opacity fade on entering view (`Reveal` variant `opacity`, no movement). Reference: opacity only, about 1.2s. | `animations/Reveal/Reveal.tsx`, `HomeTeam.tsx`, `HomeBlog.tsx` | Team trigger: opacity 0 at scroll 10000, 1 at 10800 (1440) |
| Team photos | No hover change (both sites). | `home/HomeTeam/` | Measured on reference and local |

Cleanup: the reveal's ScrollTrigger and inline clip-path are removed by `gsap.matchMedia()` when the motion preference changes and on unmount. The reveal stage is `position: sticky`, so no pin spacer is left when the section is out of view. The horizontal overflow test checks for `.pin-spacer` on the homepage.

Not verified against the reference in this pass: section entrance motion (the Reveal component on each section), Featured carousel drag, and Team hover states. They keep their existing behaviour and were not re-measured.

Process entrance (measured, implemented in `ProcessSteps.tsx`): the four step columns rise 40px and fade in (opacity 0 to 1), power4.out, about 0.88s. Desktop: one trigger for all columns (the list top at 85% of the viewport), with a 0.125s stagger. Below 1200px: each column triggers at its own top. Plays once; no hover change; reduced motion shows the final state.

## 10. Round 7 motion (homepage alignment)

| Element | Values | Source | Status |
| --- | --- | --- | --- |
| About statistics count-up | 0 to the final figure, about 1.2 s, ease-out cubic, starts once when half the tile is in view, never replays. Reduced motion shows the final figure. | `HomeAbout/HomeStatistics.tsx` | Brief value. The reference has no count-up. |
| Featured carousel slide | 500ms, `cubic-bezier(0.22, 1, 0.36, 1)`. Autoplay every 2.5 s (kept from the reference). Drag and swipe snap with a 0.25 threshold. Three copies, reset at `transitionend`. | `HomeFeaturedProjects/ProjectsCarousel.tsx` | Brief slide time. The reference used 1075ms. |
| Split CTA | Label and arrow roll in opposite directions, 380ms, `cubic-bezier(0.22, 1, 0.36, 1)`. Reverse on leave. | `shared/Button` (`variant="split"`) | Brief values. The reference is enter-only at 440ms (§8). |
| Inline link hover | Not implemented. The brief asks for a 300ms slot roll and a 4px arrow nudge; the reference's 625ms roll is kept. | | Decision needed |
| What We Do window reveal | Not implemented. The brief asks for a clip-path window; the reference uses sticky frames that slide up. | | Decision needed |

## 11. About page motion (round 8)

| Element | Values | Source | Status |
| --- | --- | --- | --- |
| Hero entrance (About only) | Photo opacity 0 to 1 over 0.6 s. Title and intro `y` 20 to 0 and opacity 0 to 1, 0.7 s, 0.1 s stagger. CTA opacity over 0.6 s, from 0.3 s. Total about 1 s, power2.out. | `PageHero` (`entrance`) | Brief values |
| Story statement | Each word from 18% opacity to 1, in order, scrubbed from "top 85%" to "bottom 55%". Paragraph `y` 12 to 0 with opacity, 0.8 s, once. | `AboutStory/AboutStory.tsx` | Brief values |
| Timeline | One click moves one card, 450ms, `cubic-bezier(0.22, 1, 0.36, 1)`. Three copies; the position wraps inside the middle copy. Drag snaps with a 0.25 threshold. No autoplay. | `AboutTimeline/AboutTimeline.tsx` | Brief values |
| Vision and Mission panels | Grid rows 0fr to 1fr over 350ms ease-out; body opacity 350ms; icon rotates 45 degrees (existing). | `AboutVisionMission` | Brief values |
| Join Our Team and Get directions | Shared roll (`AnimatedLink`, 291ms token). Arrow nudges 4px right on hover and focus. | `AboutTeam`, `OfficeLocations` | Brief value for the nudge; the roll uses the shared token |
| LinkedIn icon | Muted grey (#9a9a9a) to #0a66c2 over 300ms on hover. | `AboutTeam` | Brief colours |

## 12. About page motion (round 9)

Measured on the live reference at 1440 unless noted. Each value is the one the code uses.

| Element | Trigger | Motion | Duration and ease |
|---|---|---|---|
| Leader portrait | Photo top reaches 85% of the viewport, once | Clip from `inset(0 0 100% 0)` to `inset(0)` (top to bottom); size and crop fixed | 0.55 s, power1.inOut |
| Leader caption | Same trigger, 0.5 s delay | Opacity 0 to 1, 8 px rise | 0.4 s, power2.out |
| Team intro (label, heading, paragraph) | Wrapper top reaches 93% of the viewport, once | Opacity 0 to 1 only | 1.05 s, power4.out |
| Technical and operational card | Card top 25 px above the bottom edge, once | Opacity 0 to 1, 18 px rise to 0 | 0.4 s, power3.out; 55 ms per column |
| Card hover | Pointer or focus | Background #fff to #fafafa; edge rgba(0,0,0,0.12) to 0.24; shadow 0 4px 12px 6% black | 200 ms ease-out |
| Hero photo | On load | Scale 1.3 to 1 about the centre | 2.05 s, expo.out, after 0.38 s |
| Hero title and intro | On load | Rise 80 px to 0; opacity stays 1 | Same curve as the photo |
| Hero CTA | none | Static | n/a |
| Story statement word | Word top reaches 98% of the viewport, once | Opacity 0 to 1, 20 px rise | 0.45 s, power2.out |
| Story paragraph | Top reaches 75%, once | Opacity 0 to 1 only | 0.8 s, power2.out |
| Office photo | Scrubbed, 296 px of scroll from the stage top | `clip-path` inset(230px 26.7265%) to inset(0) | power3.inOut, scrubbed |
| Journey timeline (Next, Prev) | Click | One card (364 px) per step | 1.06 s, cubic-bezier(0.22, 1, 0.36, 1) |
| Journey drag | Pointer | 1:1 follow, snap to nearest card on release | Same easing |
| Life gallery | Time-based, always | 11 images, about 114 px/s to the left; no hover pause, no drag | Linear, 44 s loop |
| Vision and Mission title | Sticky at top 0 between about 2370 and 2480 | Pin only | n/a |

Reduced motion: every effect above is skipped or shows its end state. Effects that depend on the flag revert their GSAP context when it changes (`revertOnUpdate`).

Not reproduced by the live reference (kept because the approved recording shows them): the leader portrait clip reveal. The live DOM shows no change on the portraits, so the recording is the source for these values.


## 13. Services ecosystem and footer motion (round 10)

- Ecosystem card reveal (hover and keyboard focus), measured against the reference with 25 fps video (Design and BIM & GrafX cards, two runs each):
  - Enter: the panel starts 0 ms after the pointer enters, 0.35 s, `cubic-bezier(0.22, 1, 0.36, 1)`, after a 0.2 s delay. The reference starts at about 200 ms after the pointer enters (the first 40 ms frames are within 30 ms of the local curve) and is fully covered at about 500 ms.
  - Exit: the panel slides out in 0.15 s, `cubic-bezier(0.4, 0, 1, 1)`, with no delay. The reference is out within about 150 ms.
  - Logo: a separate element above the panel. It appears at 0.15 s with a 0.1 s fade. The reference logo is fully visible by about 170 ms, before the panel reaches it, and does not travel with the panel.
  - Translucency (closing pass): the reference panel is see-through while it rises. Local now has rest opacity 0.6, rising to 1 over 0.5 s after the same 0.2 s delay. Band brightness against the photo matches the reference from about 290 ms (alpha 0.76 at 292 ms, 0.95 against 0.93 at 412 ms, 0.99 against 1.0 at 532 ms). The reference brightens about 130 ms earlier than local's visible edge: accepted.
  - Touch and rapid pointer: a tap raises the panel and a tap outside lowers it; four quick flicks then a hold settle the same way on both sites. Keyboard: local cards take focus (`tabIndex 0`) and show the panel; the reference cards are not focusable (accepted difference).
- Ecosystem logo: see above. The previous values (0.3 s, 0.15 s delay, inside the panel) were replaced in this round.
- Reduced motion, verified in a browser: the reveal and logo have `transition: none` at rest.
- Footer newsletter: no motion. Its controls are disabled.
- Footer nav links underline on hover (no roll), as verified by `navigation.spec.ts`. Back to top hover fill is not measured yet.

## 14. Project Delivery motion (round 12)

- Hero parallax: the photo moves down at 0.4 times the scroll inside the clipped hero (`PageHero` `imageParallax`). The hero is not pinned; heading, intro and CTA scroll normally. Reduced motion skips the effect.
- Delivery rows: the text group rises 40 px and fades with a 0.225 s delay over 0.95 s (`Reveal` `distance`, `delay`, `duration`; cubic ease-out). Photos do not wait for the text.
- Engagement (desktop, 1200 px and up): one scrubbed GSAP timeline from scroll 3142 to 3912. Central photo scale 0 to 1 with opacity 0 to 1; portrait and card grid on separate keyframe layers so the cards pin earlier (about 3600) and the portrait pins near 3950; cards slide from plus or minus 196 px and fade from 0.2; icons scale from 0.3. Reverse scrolling replays the same timeline. Reduced motion skips it. No card hover effect.
- Measurements and accepted differences: see `PROJECT-DELIVERY-VISUAL-MOTION-AUDIT.md`.
