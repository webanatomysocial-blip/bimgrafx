# Public website design system

Status: foundation complete (Phase 1). No homepage sections or inner pages are built yet.
Reference: https://bimgrafxv2.framer.website/version-2 (measured with computed styles and screenshots at 1440px, 1920px and 390px).

Written for: developers building the public pages next.

---

## 1. Styling architecture

The public site uses **custom CSS and CSS Modules only**. It uses no Tailwind utilities, no `@apply`, no `@utility`, no `cn()` helper and no CSS framework.

| Layer | Where | Scope |
| --- | --- | --- |
| Admin | `src/app/(admin)/globals.css` (Tailwind v4, Preflight, shadcn tokens, `.admin-root`) | Admin root layout only. Unchanged by this phase. |
| Public tokens | `src/styles/website/tokens.css` | `.website-root` only. Never `:root`. |
| Public reset | `src/styles/website/reset.css` | `.website-root`, zero specificity (`:where()`). Replaces Preflight for the public site. |
| Typography roles | `src/styles/website/typography.css` | `.website-root .type-*` |
| Page shell | `src/styles/website/layout.css` | `.website-body`, `.website-root`, `.website-main` |
| CSS animation | `src/styles/website/animations.css` | Keyframes and the reduced-motion rule, all scoped |
| Entry | `src/styles/website/website.css` | Imports the five files above in order. Imported once, by `src/app/(website)/layout.tsx`. |
| Component styles | `*.module.css` beside each component | Hashed class names, no leakage between components |

### Isolation from the admin

- **Two root layouts.** `src/app/(admin)/layout.tsx` and `src/app/(website)/layout.tsx` each render their own `<html>` and `<body>`. The public layout never imports admin CSS, so Tailwind, Preflight and the shadcn tokens never reach a public page.
- **Scoped public CSS.** Every global public selector starts with `.website-root`, so even a shared stylesheet could not restyle admin markup.
- **Different document loads.** Moving between the two root layouts is a full page load in Next.js. Public stylesheets therefore never persist into admin pages.
- **Measured.** The production build produces a 5.6 KB public stylesheet with no Tailwind variables, and a 97 KB admin stylesheet that contains them. The admin login was checked in the browser: it loads only admin styles, `.admin-root` is present, and there is no `.website-root` and no public skip link. The admin E2E suite passed 37 tests with 1 skipped (the same result as before).
- **Admin font (fixed in this phase).** The admin's `--font-sans` token referred to itself, so `html { @apply font-sans }` never resolved and the body fell back to the browser's serif font. Radix portals (dialogs, selects, menus) render into `body`, so they were affected too. Fix: the Inter variable (`--font-admin`) is now set on `<html>` in `src/app/(admin)/layout.tsx`, and `--font-sans` points to it in `src/app/(admin)/globals.css`. Admin typography is otherwise unchanged. Browser check: `html`, `body` and `.admin-root` all compute to Inter.

### Tailwind and Preflight

Tailwind and Preflight remain in the project for the admin only. Preflight is not imported by any public file. The public reset is written out in `reset.css`, so the public site owns its element defaults.

---

## 2. Folder structure

```
frontend/
  public/
    images/  icons/  fonts/  videos/      (empty; .gitkeep placeholders until assets arrive)
  src/
    app/
      (admin)/                           admin root layout, globals.css, admin/ routes (URLs unchanged)
      (website)/                         public root layout, page.tsx (homepage placeholder)
    components/
      animations/                        Reveal, Parallax, SmoothScroll (GSAP and Lenis)
      website/
        layout/                          Header, Footer, MobileMenu, SkipLink, navigation.ts
        shared/                          Container, Section, SectionHeading, Grid, Button,
                                         TextLink, AnimatedLink, Badge, ImageWrapper, Divider
        home/                            (empty; homepage sections go here)
    hooks/                               use-prefers-reduced-motion.ts (and existing hooks)
    lib/
      animation/gsap.ts                  one place that registers ScrollTrigger
      join-classes.ts                    joins CSS Module class names
      website/current-year.ts            cached year for the footer
      cms/                               unchanged
    styles/website/                      see section 1
```

### Static content

Static website content (team, FAQs, process, company history, statistics, service descriptions, offices, section copy and navigation) lives in `src/content/website/`, as typed data files. Import from `@/content/website`. Each file is marked provisional and cites the reference. Components only render this data, so copy changes never touch markup. See [REFERENCE-CAPTURE.md](REFERENCE-CAPTURE.md) for the source and the open conflicts, and [PUBLIC-FRONTEND-PLAN.md](PUBLIC-FRONTEND-PLAN.md) §2.

Planned, not created: `website/about/`, `website/services/`, `website/portfolio/`, `website/blogs/`, `website/contact/`, `website/shared/` for section components that are specific to one page. Create each folder when its page is built.

---

## 3. Design tokens

All tokens are custom properties on `.website-root`, prefixed `--bgx-`. A token that is a placeholder is marked as one, and the reason is in section 9.

### Colour

| Token | Value | Use | Source |
| --- | --- | --- | --- |
| `--bgx-color-white` | `#ffffff` | Page surface, light buttons | Measured |
| `--bgx-color-ink` | `#0a0a0a` | Primary text | Measured |
| `--bgx-color-body` / `--bgx-color-text-muted` | `#757575` | Lead and body text | Measured |
| `--bgx-color-secondary` | `#4d4d4d` | Secondary text | Measured |
| `--bgx-color-primary` | `#1b75bb` | Brand blue: event dates, eyebrow accent | Measured |
| `--bgx-color-secondary-brand` | `#222a35` | Dark ink: hero base, button text | Measured |
| `--bgx-color-accent` | `#89d495` | Mint card (500 × 477, 32px padding) | Measured |
| `--bgx-color-surface-dark` | `#0f0f0f` | Near-black band (services) | Measured |
| `--bgx-color-surface-charcoal` | `#262626` | "Open to new" band | Measured |
| `--bgx-color-surface-ink` | `#151f26` | Eyebrow ink on dark | Measured |
| `--bgx-color-header` | `rgb(0 0 0 / 0.7)` | Header bar, 56px tall | Measured |
| `--bgx-color-border` | `rgb(10 10 10 / 0.12)` | Borders and rules | **Placeholder** |
| `--bgx-color-placeholder` | `#e9e9e9` | Image loading background | **Placeholder** |

The style census (REFERENCE-CAPTURE.md §2) found more colours. Those with a confirmed role are tokens: `--bgx-color-surface-services` (#121212), `--bgx-color-button` (#f6f6f6, the CTA background), `--bgx-color-accent-yellow` (#f4dc2e, process numerals), `--bgx-color-accent-orange` (#f28f3f, process sub-labels), and the grey steps `--bgx-color-grey-200` to `-400`. `#ffdd00` was seen once with no confirmed role and is not used.

### Typefaces and weights

- **Poppins** (`--bgx-font-heading`, `--bgx-font-body`): headings, body, eyebrows, lead text, event dates. Weights 400, 500, 600.
- **Inter** (`--bgx-font-ui`): stat counters, card titles, buttons, navigation labels. Weights 500, 600.
- Both load through `next/font/google` with `display: swap`, in the public layout only.
- The reference also uses Geist (process numerals at 390px, and a 15px label at 1440px) and Roboto Condensed (one stray 13px run). Golos Text was not seen. Geist is not loaded and will not be introduced: Poppins and Inter are the only public font families (REFERENCE-CAPTURE.md §2).
- Weights: `--bgx-weight-regular` 400, `--bgx-weight-medium` 500, `--bgx-weight-semibold` 600.

### Type scale

| Role class | Font | Size (desktop / mobile) | Weight | Line height | Tracking | Measured on |
| --- | --- | --- | --- | --- | --- | --- |
| `.type-display` | Poppins | 81.4075px from 1200px (measured at 1280px and 1440px); 40px placeholder below 1200px | 600 | 1 | −0.05em | Featured heading |
| `.type-h2` | Poppins | 64px / 40px | 600 | 1 | −0.03em | Section headings |
| `.type-h3` | Poppins | 40px / 28px | 600 | 1.2 | 0 | **Assumed** (reference H3 "Join Our Team" not measured) |
| `.type-eyebrow` | Poppins | 14px | 500 | 19.6px | −0.04em | Section labels |
| `.type-lead` | Poppins | 20px | 500 | 26px | −0.03em | Lead and description text, grey |
| `.type-body` | Poppins | 16px | 400 | 24px | 0 | Event description |
| `.type-small` | Poppins | 14px | 400 | 19.6px | −0.04em | Captions and small text |
| `.type-stat` | Inter | 40px | 600 | 48px | −0.05em | Stat counters |
| `.type-card-title` | Inter | 40px / 28px | 500 | 1.2 | −0.04em | Service card titles |
| `.type-button` | Inter | 16px | 600 | 1 | 0 | Buttons and navigation |

Tokens behind these: `--bgx-text-*`, `--bgx-leading-*`, `--bgx-tracking-*`. Responsive values switch in `tokens.css` at 1200px.

Roles added from the census: `.type-h4` (24px / 1.2 / 500, process titles) and `.type-step-number` (Poppins 300, 120px from 1200px and 72px below, yellow; the 72px value was Geist in the reference). Measured but not yet a role: event title 32px / 600 / 40px, event date 42px Poppins 600 in brand blue, hero stat 32px / 500 / 44.8px, hero stat caption 16px / 500 / 22.4px.

### Spacing, layout and radius

| Token | Value | Source |
| --- | --- | --- |
| `--bgx-page-padding` | 20px below 1200px, 40px at 1200px and up | Measured (container side padding) |
| `--bgx-section-padding-y` | 60px below 1200px, 120px at 1200px and up | Measured at 390px and 1440px |
| `--bgx-grid-gap` | 40px (column gap) | Measured |
| `--bgx-card-gap` | 24px | Measured |
| `--bgx-card-padding` | 32px | Measured (mint card) |
| `--bgx-header-height` | 56px | Measured |
| `--bgx-button-height` | 52px | Measured (CTA 402 × 52) |
| `--bgx-container-max` | 1920px | Inferred: the reference has no max width up to 1920px (content 1825px at 1920). Caps wider screens. |
| `--bgx-radius-none` | 0 | Measured: all anchors and cards are square |
| `--bgx-shadow-none` | none | No shadows found in the captures |

### Motion

| Token | Value | Status |
| --- | --- | --- |
| `--bgx-duration-fast` | 200ms | **Placeholder** |
| `--bgx-duration-base` | 400ms | **Placeholder** |
| `--bgx-duration-slow` | 900ms | **Placeholder** (used by the CSS fade-in) |
| `--bgx-ease-standard` | `cubic-bezier(0.22, 1, 0.36, 1)` | **Placeholder** |
| `--bgx-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | **Placeholder** |
| `--bgx-roll-duration` | 600ms | Provisional. Menu link roll (SiteMenu) |

The reference's transition durations and easing were not measured. These are starting points. Replace them after measuring the reference's motion.

### Z-index

| Token | Value | Use |
| --- | --- | --- |
| `--bgx-z-base` | 0 | Default |
| `--bgx-z-header` | 50 | Sticky header |
| `--bgx-z-menu` | 60 | Mobile menu panel |
| `--bgx-z-skip-link` | 70 | Skip link when focused |

---

## 4. Responsive rules

### Breakpoints

| Breakpoint | Value | Use |
| --- | --- | --- |
| Tablet | 768px | Grids move to 2 columns |
| Desktop | 1200px | Desktop navigation, 64px H2, 40px page padding, 120px section padding, 1200px split label grid |

Media queries cannot read custom properties, so breakpoints are written as literal values. The desktop breakpoint matches the reference's measured switch point (layout changes between 1151px and 1200px, with 1200px as the first desktop width).

Other breakpoints (1024, 1280, 1440, 1920) are listed in the brief. They are reached through fluid values (`clamp`, `minmax`, percentages) rather than separate rules. Add a media query only when a layout actually changes.

### Layout primitives

- **Container** (`shared/Container`): full width, capped at `--bgx-container-max`, with `--bgx-page-padding` on both sides. `variant="wide"` removes the cap.
- **Section** (`shared/Section`): vertical padding `--bgx-section-padding-y`. `tone="dark"` switches to the near-black band with light text.
- **Split grid** (`shared/Grid` → `SplitGrid`): at 1200px and up, the label column is `minmax(0, calc(25% - 44px))` and the content column is `minmax(0, 1fr)`, with a 40px gap. This was measured at 1200, 1440 and 1920px: the content starts at about 25% of the width plus 36px, from the screen edge. The 44px is derived from those three points. The reference's content width at 1440px (1009px) does not match this formula exactly, so verify this against the reference when the first split section is built.
- **Grid** (`shared/Grid`): 1 column on mobile, 2 at tablet, and the requested count (2, 3 or 4) at desktop. `minmax(0, 1fr)` columns prevent overflow.

### Rules the layout follows

- No fixed page widths. Use `max-width` with `%`, `minmax()` or `clamp()`.
- `.website-root` uses `overflow-x: clip` so a wide child cannot create horizontal scroll. `clip` does not break `position: sticky`.
- Images use `ImageWrapper` with a fixed aspect ratio, so layout does not shift as images load.
- Checked for horizontal overflow at 320, 375, 390, 480, 768, 1024, 1280, 1440 and 1920px in the browser: no overflow at any width.

---

## 5. Components

| Component | Path | Props | Notes |
| --- | --- | --- | --- |
| `Container` | `shared/Container` | `as`, `variant` (`standard`, `wide`) | |
| `Section` | `shared/Section` | `as`, `id`, `tone` (`light`, `dark`), `label` | `label` gives the region an accessible name when no heading is visible |
| `SectionHeading` | `shared/SectionHeading` | `eyebrow`, `title`, `level` (2, 3), `description`, `tone`, `id` | Also exports `Eyebrow` and `Description` |
| `Grid` | `shared/Grid` | `columns` (2, 3, 4) | |
| `SplitGrid` | `shared/Grid` | `label`, `children` | Label left, content right, from 1200px |
| `Button` | `shared/Button` | `href`, `variant` (`light`, `dark`, `outline`), `arrow`, `onClick` | Renders `Link` when `href` is set, otherwise `button` |
| `TextLink` | `shared/TextLink` | `href` | Underlined inline link |
| `AnimatedLink` | `shared/AnimatedLink` | `href`, `variant` (`roll` default, or `underline` for footer links) | Hover and focus roll the label up (`roll`) or underline it (`underline`). The copy is `aria-hidden`. CSS only. Gates the route and sets `aria-current`. |
| `Badge` | `shared/Badge` | `tone` (`default`, `inverse`) | Placeholder styling |
| `ImageWrapper` | `shared/ImageWrapper` | `ratio` (CSS value, e.g. `"667 / 405"`) | Use with `next/image` and `fill` |
| `Divider` | `shared/Divider` | `tone` (`light`, `dark`) | |
| `Header` | `layout/Header` | none | Server component. Desktop nav from 1200px. |
| `MobileMenu` | `layout/MobileMenu` | `items` | Client component. Escape and route change close it. |
| `Footer` | `layout/Footer` | none | Server component |
| `SkipLink` | `layout/SkipLink` | none | First focusable element |

### Class names and variants

- Component classes come from CSS Modules: `styles.button`, `styles.light`, and so on. Class names describe the part they style (`header`, `navList`, `panel`), not its appearance.
- Global role classes (`type-*`) are the only shared names. They are scoped under `.website-root`.
- Variants use CSS Module modifier classes (`styles.dark`) or `data-*` attributes (`data-tone="dark"` on Section). Choose data attributes when the variant describes state that a stylesheet selects on, such as tone.
- Inline styles appear only for dynamic values: `ImageWrapper` sets `aspectRatio` inline.

---

## 6. Animation architecture

### Libraries

| Library | Used for | Where |
| --- | --- | --- |
| CSS transitions | Hover states (`AnimatedLink`, `Button` arrow, menu items) | CSS Modules |
| CSS keyframes | One-off fades (`.motion-fade-in`) | `animations.css` |
| GSAP + ScrollTrigger | Scroll-triggered reveals, parallax scrub | `components/animations/*`, registered once in `lib/animation/gsap.ts` |
| Lenis | Smooth scrolling | `components/animations/SmoothScroll` |
| Motion (`motion` package) | Not used in the foundation. Installed previously and left as is. Remove it if no page needs it. | — |

### Components and utilities

- **`Reveal`** (`components/animations/Reveal`), props `variant` and `delay`:
  - `fade`: opacity and 32px rise.
  - `mask`: the content slides up from behind its own box (`overflow: hidden` on the root).
  - `clip`: `clip-path` inset reveal, for images.
  - `stagger`: animates each direct child with an 0.08s stagger.
  - All variants run once, when the element's top reaches 85% of the viewport.
- **`Parallax`** (`components/animations/Parallax`), prop `speed` (percent, default 8, keep ≤ 8): a 120%-tall layer scrubs inside a clipping frame. The layer is offset by `-10%` at the top, so it never shows an edge.
- **`SmoothScroll`**: mounted in the public layout only. Runs Lenis on GSAP's ticker (one animation loop), calls `ScrollTrigger.update` on each scroll, and destroys Lenis on unmount. On a route change it scrolls to the top unless the URL has a hash. Elements with `data-lenis-prevent` keep native scrolling; the mobile menu uses this.
- **`usePrefersReducedMotion`** (`hooks/use-prefers-reduced-motion.ts`): `useSyncExternalStore` with a server snapshot of `false`, so the first render matches the server HTML. Reveal and Parallax skip their animation when it is `true`. SmoothScroll does not start Lenis.
- **Reduced motion in CSS**: `animations.css` turns off every CSS animation and transition under `.website-root`. It uses `!important`, because component CSS Modules set their own transitions and would otherwise win.

### Rules

- Animate `transform` and `opacity`, and `clip-path` for image reveals. Do not animate layout properties.
- GSAP `useGSAP` with `scope` handles cleanup: its tweens and ScrollTriggers are reverted on unmount and when dependencies change.
- No animation runs in the admin. `SmoothScroll` and the GSAP components are imported only by the public layout and public pages.
- Content is in the HTML before any animation runs. Animations set the starting state only after hydration, so a page without JavaScript shows the full content.

---

## 7. Accessibility

- Skip link to `#main` as the first focusable element. The `<main>` element has `id="main"`.
- Header nav: `<nav aria-label="Primary">`. Footer nav: `aria-label="Footer"`. Mobile nav: `aria-label="Mobile"`.
- Mobile toggle: `aria-expanded` and `aria-controls`. Escape closes the panel. The panel is `hidden` when closed.
- Focus ring: 2px `--bgx-color-primary` outline, 3px offset, on `:focus-visible` only.
- `AnimatedLink` duplicates its label for the roll effect. The duplicate is `aria-hidden`, so screen readers announce the link once.
- Headings: one `h1` per page (the homepage placeholder uses `h1`). Section headings use `h2`, cards use `h3`.
- Contrast: body text `#757575` on white is 4.6:1, which passes AA for normal text. Verify any new pairings. The dark-section description colour is a placeholder (see section 9).

Not yet verified: keyboard-only navigation through the full header, the mobile menu focus return, and an axe scan of public pages. These belong with the first public pages.

---

## 8. Creating a new section

1. Create `src/components/website/home/<Name>/` (or the page folder) with `<Name>.tsx` and `<Name>.module.css`.
2. Use the shared primitives for structure: `Section`, `Container`, `SectionHeading`, `Grid`, `SplitGrid`, `Button`, `AnimatedLink`, `ImageWrapper`.
3. Put section-specific layout in the module CSS. Use tokens (`var(--bgx-...)`), not literal colours or sizes. Add a token to `tokens.css` if a value appears in more than one place.
4. Add a `@media (min-width: 1200px)` rule for the desktop layout. Keep mobile as the default.
5. Fetch CMS data in the page (server component) with the functions in `src/lib/cms/cached.ts`. Pass plain props to the section. Do not add a second API client.
6. Wrap entrance animations in `<Reveal>`. Do not write a GSAP timeline inside the section unless the sequence needs it.
7. Give each section an accessible name: a visible heading, or `label` on `Section`.
8. Check the section at 320, 390, 768, 1024, 1440 and 1920px for horizontal overflow, and check the console.

---

## 9. Reference findings and open items

### Measured

- Typography, colours, container and section spacing, header height, button height, card padding, the square corners, and the label-column grid. See sections 3 and 4.
- Services: cards are stacked in one column at every width (card text 592px at 1440px, 512px at 1280px, 671px at 768px, 293px at 390px). Process: four columns at 1440px (about 336px pitch) and 1280px (about 296px pitch), one column at 768px and 390px. The stepped heights from the earlier audit (486 / 606 / 726 / 846px) were not re-verified in the 2026-12-15 capture.
- Featured cards: 667 × 405px (about 1.65:1), in a carousel. The carousel behaviour was not captured.
- Blog cards: four per row.
- Entrance animations: many elements start at `opacity: 0`, and a full-page capture shows empty sections because the reveals were not triggered. `transition: all` is used on links in the reference.

### Unresolved

| Item | Status | Plan |
| --- | --- | --- |
| Menu overlay contents | Not opened. Clicking the "Menu" text did not open it in the reference. | Inspect again with a ref-based click before the header is finished. |
| Button box | Desktop CTA measured: background `#f6f6f6`, label `#222a35` (Inter 16px 600), 52px tall, 20px side padding, square corners. The arrow block size and the white button on the blue band are only partly captured. | `Button` uses the measured values. Confirm the arrow block at 1440px. |
| Card border and background colours other than the mint card | Not captured | Confirm when service and blog cards are built. |
| Hover states | Measured in round 5 | Roll (menu link, CTA, directions), underline (footer links), 90-degree turn (boxed plus). See PUBLIC-MOTION-SPEC §8. |
| Transition durations and easing | Not measured | Placeholders in tokens (section 3). |
| Featured heading size below 1280px | 81.4075px measured at 1280px and 1440px. Not measured at 1200–1279px or at tablet and mobile widths (the element is not a single leaf there). | Tokens use 81.4075px from 1200px and 40px below. Confirm at 1200px and 768px. |
| Header position and behaviour | Sticky is assumed. Fixed vs sticky and the background over light sections were not checked. | Check by scrolling the reference. |
| Desktop navigation breakpoint | Assumed to be 1200px, the same as the layout breakpoint. | Check the reference's nav at 1024 and 1200px. |
| Footer measurements | Footer padding, colours and text colour not measured separately. | Placeholders. Measure the reference footer. |
| Dark-section description colour | `rgb(255 255 255 / 0.72)` is a placeholder. | Measure from the services or team band. |
| H3 size | 28px mobile and 40px desktop are assumed, from the card title. | Measure the "Join Our Team" heading. |
| Section bottom padding | Inconsistent in the reference because some items are hidden until revealed. | Use the top padding value; revisit once sections are built. |
| Tablet and mobile section lists | Captured at 1280px, 768px and 390px in the 2026-12-15 capture (REFERENCE-CAPTURE.md). | Use the 768px and 390px captures for the mobile layouts. |
| Logo | Supplied: the original PNG from the reference (`public/assets/brand/`). The reference has no SVG logo. | Supply an SVG logo if one exists. |
| Public route names | `/about`, `/what-we-offer`, `/blog`, `/contact`, `/portfolio` are taken from the reference or assumed. `/portfolio` is assumed. | Confirm the route names before the inner pages are built. |

### Not copied from the reference

Copy text (headlines, body paragraphs, FAQ answers, addresses, phone numbers, team names) is not hardcoded. Content comes from the CMS or from the client. The footer headline and social links are not reproduced for the same reason.

---

## 10. Asset requirements

| Asset | Where it goes | Notes |
| --- | --- | --- |
| Logos (PNG, from the reference) | `public/assets/brand/` | Header, hero wordmark, footer brand strip. Listed in [PUBLIC-ASSETS.md](PUBLIC-ASSETS.md). |
| Hero and menu photos | `public/assets/home/hero/`, `public/assets/navigation/` | Taken from the reference. The client must confirm reuse before launch. |
| Client logos | `public/assets/clients/` | Hero row, from the reference. Reuse to be confirmed by the client. |
| Team photos | Media library | Team section (CMS) |
| Project images | Media library, via `/uploads/...` | Portfolio. Served through the API. |
| Event images | Media library | If events are added |
| Fonts | `next/font/google` (Poppins, Inter) | No local font files are needed |
| Video | `public/videos/` | Not seen in the reference. Add only if a section needs it. |

Images from the CMS keep their existing paths and optimization through `next/image`. The backend and media API are unchanged.

---

## 11. Verification

Foundation round (2026-12-15), run on the current tree:

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passes. Stale generated types in `.next/dev/types` were removed and the dev server was restarted. No source errors. |
| `npm run lint` | Passes |
| `npm run build` (output in `.next-build`) | Passes. `/` is static with daily revalidation (from the cached footer year). |
| Production smoke test (`next start`, earlier round) | `/` and `/admin/login` 200, unknown route 404, `/cms-revalidate` 405 for GET |
| Admin E2E (`npm run test:e2e`, ports 3100 and 5100) | 37 passed, 1 skipped (mobile-only navigation check, by design). Run after the font change. |
| Public `/` in the browser | Loads, title "Bimgrafx", no console errors, no horizontal overflow at 390px, 1440px and the other widths checked in the foundation round |
| Desktop nav and mobile toggle | Switch at 1200px. Mobile menu opens, sets `aria-expanded`, closes on Escape. |
| Public CSS isolation | Public stylesheet has no Tailwind variables. Admin stylesheet has them. |
| Admin font (fixed) | `html`, `body` and `.admin-root` compute to Inter. Before the fix, `body` computed to the serif fallback. |
| Public font | `body` computes to Poppins |
| Static content | Typed files type-check. Data sanity script: IDs unique, counts as captured (team 4, FAQs 8, process 4, services 4 with 5 capabilities each, offices 3, about counters 4, nav 5, footer building types 9). |
| Public code uses Tailwind | No |

Not run in this round: backend unit and integration tests (the backend is unchanged), and browser checks of the static content in the page (no section uses it yet).

---

## 12. Files

Foundation round: `src/styles/website/{tokens,reset,typography,layout,animations,website}.css`, `src/app/(website)/layout.tsx`, `src/components/animations/{Reveal,Parallax,SmoothScroll}/*`, `src/components/website/layout/{Header,Footer,MobileMenu,SkipLink}/*`, `src/components/website/shared/*` (10 primitives), `src/hooks/use-prefers-reduced-motion.ts`, `src/lib/animation/gsap.ts`, `src/lib/join-classes.ts`, `src/lib/website/current-year.ts`.

Static content round: `src/content/website/{types,navigation,section-copy,team,faqs,process,company,services,offices,index}.ts`. Navigation moved from `components/website/layout/navigation.ts`.

Admin font fix: `src/app/(admin)/layout.tsx`, `src/app/(admin)/admin/layout.tsx`, `src/app/(admin)/globals.css`.

Cleanup: removed unused Create Next App SVGs from `frontend/public/` (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`). None were referenced. `.gitignore` covers machine-specific Claude and editor settings (`.claude/*.local.*`, `.claude/worktrees/`, `.claude/projects/`, `.idea/`, `.vscode/*.local.*`).

Docs: `docs/REFERENCE-CAPTURE.md` (new), `docs/PUBLIC-DESIGN-SYSTEM.md`, `docs/PUBLIC-FRONTEND-PLAN.md`, `docs/FRONTEND-INTEGRATION.md`, `docs/API.md`, `frontend/README.md`.

## 11. Grid and intro tokens (refinement round)

| Token | Value | Status |
| --- | --- | --- |
| `--bgx-grid-columns` | 4 (documentation; the lines are written out in `ArchitecturalGrid`) | Confirmed (reference footer dividers) |
| `--bgx-grid-line-light` | `rgb(0 0 0 / 0.06)` | Provisional |
| `--bgx-grid-line-dark` | `rgb(255 255 255 / 0.06)` | Provisional |
| `--bgx-grid-line-width` | 1px | Confirmed (reference dividers) |
| `--bgx-z-intro` | 80 | Layer for the homepage intro |
| `--bgx-z-transition` | 90 | Page curtain (proposed, see PUBLIC-MOTION-SPEC §3a) |
| `--bgx-intro-ease` | `power2.inOut` | Provisional (timeline values in the motion spec) |
