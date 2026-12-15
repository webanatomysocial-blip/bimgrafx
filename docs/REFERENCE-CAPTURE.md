# Framer reference capture

Reference: https://bimgrafxv2.framer.website/version-2 (page title "BimgrafX")
Captured: 2026-12-15, in headed Chromium, at 1440px, 1280px, 768px and 390px. Desktop widths are the viewport width, and the page had a classic 15px scrollbar, so the layout width is the viewport minus 15px (for example 1425px at 1440px). Some sections are hidden until scrolled into view, so each capture scrolls the full page first.

Written for: the developers who build each section, so they can check their work against measured values.

Screenshots (full page, one per width) are kept locally in `.playwright-mcp/reference/` (git-ignored, because they show the client's site). Files:
- `reference-1440-full.png` (1425 × 16576 px)
- `reference-1280-full.png` (1265 × 16554 px)
- `reference-768-full.png` (753 × 20417 px)
- `reference-390-full.png` (375 × 18645 px)

Copy for every section is in `frontend/src/content/website/` (typed, provisional). This file records the measurements and the open questions. Header, menu panel, footer and button measurements are in [REFERENCE-GLOBAL-COMPONENTS.md](REFERENCE-GLOBAL-COMPONENTS.md).

---

## 1. Layout by width

Measured values are the computed styles of the rendered elements. "x" is the left edge, "w" the width, in CSS pixels, from the viewport's left edge.

| Element | 1440px | 1280px | 768px | 390px |
| --- | --- | --- | --- | --- |
| Page padding (container sides) | 40px (What We Do x=40) | 40px | 20px | 20px |
| Section top padding | 120px | 120px (assumed) | not re-measured | 60px |
| Hero subtitle (H1 element) | 20px / 26px, Poppins 500, −0.03em, x=40 w=520 | 20px / 26px, x=40 w=520 | 20px / 26px, x=20 | 20px / 26px, x=20 w=335 |
| Section H2 (default) | 64px / 64px, Poppins 600, −0.03em | 64px / 64px | 40px / 40px | 40px / 40px |
| H2 content column (split layout) | x=376, w=1009 | x=336, w=889 | x=20, w=713 (single column) | x=20, w=335 |
| "What We Do" H2 (full width) | x=40, w=1345 | x=40, w=1185 | x=20, w=713 | x=20, w=335 |
| Featured Projects heading | 81.4075px / 97.7px, −4.07px, x=40 w=729 | 81.4075px / 97.7px, x=40 w=609 | not found as a single element (see §3) | not found as a single element (see §3) |
| Service card titles | 40px / 48px, Inter 500, −1.6px, x=81, w=592 | 40px / 48px, x=81, w=512 | 28px / 33.6px, x=41, w=671 | 28px / 33.6px, x=41, w=293 |
| Service cards layout | stacked, one per row (CAD at y=6494, Design BIM at 7382) | stacked | stacked | stacked |
| Process step titles | 24px / 28.8px, Poppins 500, −0.72px | 24px / 28.8px | 24px / 28.8px | 24px / 28.8px |
| Process steps layout | 4 columns: x=56, 392, 729, 1065 (≈336px pitch) | 4 columns: x=56, 352, 649, 945 (≈296px pitch) | 1 column (w=681) | 1 column (w=303) |
| Stat counters (40px Inter 600, 48px) | 4 columns: x=60, 397, 735, 1072 | 4 columns: x=60, 357, 655, 952 | 1 column, x=40, stacked (264px apart) | 1 column, x=40 |
| Office titles (32px / 38.4px Poppins 500) | 3 columns: x=438, 775, 1111 | 3 columns: x=398, 695, 991 | 1 column, x=82 | 1 column, x=82 |
| Office contact lines (14px / 18.2px Poppins 500) | x aligned with office title column | same | same | same |
| "Join Our Team" heading | H2, 64px, x=72, w=436 | H2, 64px, x=72, w=436 | H3, 28px / 33.6px, x=235, w=284 | H3, 28px / 33.6px, x=46, w=284 |
| Footer heading (H2 "Open To New Projects…") | 64px, x=32, w=650 | 64px, x=32, w=572 | not re-measured | not re-measured |
| Header | 56px tall. Desktop nav links present. | Desktop nav links present. | Only the "Menu" control (no nav links in the DOM list). | Only the "Menu" control. |
| CTA "Start a Project" (button) | label 16px Inter 600, −0.48px, #222a35; button 239 × 52, bg #f6f6f6, padding 20px sides, square | button 204 × 52, bg #f6f6f6 | not re-measured | label block 16px Inter 600 (census) |

Layout rule confirmed at all three desktop-ish widths: the split content column starts at **25% of the viewport minus 64px** (equivalently 25% of the container width minus 44px, plus the 40px page padding and the 40px gap). At 1440px this gives x=376, at 1280px x=336, and at 1920px x=496 (earlier capture).

Desktop breakpoint: the single-column to split-column switch happens between 1151px and 1200px. Below 1200px the H2 is 40px.

---

## 2. Style census

Every visible text element was counted by its computed font, size, weight, line height, tracking, colour and the nearest background. The counts show which combinations the reference actually uses.

### Colours (background or text)

| Value | Where it appears |
| --- | --- |
| `#ffffff` | Page surface; text on dark and blue |
| `#0a0a0a` | Primary text |
| `#222a35` | Button label, offices and dark headings |
| `#151f26` | 13px text in one small group (with the Roboto Condensed run). Not the eyebrow colour. |
| `#4d4d4d` | Secondary body text (event description, 16px and 18px) |
| `#757575` | Lead paragraphs and muted text on white |
| `#f6f6f6` | CTA button background (desktop) |
| `#e3e3e3` | Small labels on dark (390px) |
| `#bfbfbf` | Small labels on dark (1440px) |
| `#8a8a8a` | Muted text on dark (services, footer) |
| `#f4dc2e` | Process step numbers (yellow) |
| `#f28f3f` | Process sub-labels (orange, Poppins 700, 14px). Also the background of a 15px Geist label at 1440px. |
| `#1b75bb` | Process band background; event dates; Events eyebrow |
| `#89d495` | Mint card (Careers) background; text on it is `#0f0f0f` |
| `#0f0f0f` | Dark band (services, footer background) |
| `#121212` | Services band background (390px and 1440px) |
| `#262626` | "Open to new" band (from the earlier audit; not in this census) |
| `rgb(0 0 0 / 0.7)` | Header bar background |
| `#ffdd00` | Observed once (Inter 16px 400, on `#0f0f0f`). Role not confirmed. |
| `rgb(255 255 255 / 0.5)` | Text on dark (Inter 16px 400) |
| `#0000ee` | Browser default on unstyled anchors (ignore) |

### Typefaces

- **Poppins**: headings, body, eyebrows, lead text, event titles and dates, office titles, process titles. Weights 400, 500, 600, 700 (700 only for the orange sub-labels), and 300 for the process numerals on desktop.
- **Inter**: stat counters, service card titles, buttons, navigation labels, office contact labels (on one occasion), small labels. Weights 400, 500, 600.
- **Geist**: process step numbers at 390px (72px, weight 300, yellow), and a 15px label on an orange background at 1440px. Geist is loaded by the reference and used in two places, so it is not an accident. Decided: not loaded. Poppins and Inter are the only public font families.
- **Roboto Condensed**: one 13px run, colour `#151f26`, observed at 1440px and 390px. Probably a stray element. Not used.

### Type scale in use (desktop and mobile)

| Role | Size and line height | Weight | Tracking | Font |
| --- | --- | --- | --- | --- |
| Display (featured heading) | 81.4075px / 97.7px | 600 | −0.05em | Poppins |
| H2 section heading | 64px / 64px (desktop), 40px / 40px (below 1200px) | 600 | −0.03em | Poppins |
| H2 on tablet, for "Beyond the Blueprint." | 32px / 32px | 600 | −0.03em | Poppins (element is a `<p>` at 1440px) |
| H3 card title (services, Join Our Team) | 40px / 48px (desktop), 28px / 33.6px (mobile) | 500 | −0.04em | Inter (services), Poppins (Join Our Team) |
| H3 office title | 32px / 38.4px | 500 | −0.04em | Poppins |
| H3 event title | 32px / 40px (desktop), 24px / 30px (mobile) | 600 | −0.02em | Poppins |
| H3 process title | 24px / 28.8px | 500 | −0.03em | Poppins |
| Step number | 120px / 102px (desktop, Poppins 300), 72px / 61.2px (mobile, Geist 300) | 300 | −0.05em | Poppins or Geist |
| Lead | 20px / 26px | 500 | −0.03em | Poppins |
| Body | 16px / 24px (or 18px / 27px in one place) | 400 | 0 to −0.02em | Poppins |
| Eyebrow | 14px / 19.6px | 500 | −0.04em | Poppins |
| Office contact | 14px / 18.2px | 500 | −0.03em | Poppins |
| Stat counter | 40px / 48px | 600 | −0.05em | Inter |
| Stat label | 20px / 26px (about), 16px / 22.4px (hero stat caption) | 500 | −0.03em | Inter or Poppins |
| Button label | 16px / 19.2px | 600 | −0.03em | Inter |
| Navigation label | not separately measured (the header links were not inspected by computed style) | — | — | — |

---

## 3. Structural variances between widths

These show up in the DOM, so a component that follows the desktop markup will not match mobile. Treat them as content decisions when building each section.

| Item | Observation | Plan |
| --- | --- | --- |
| Hero "H1" | The only H1 is the subtitle (20px). The wordmark is an image. | Use the subtitle as the page `h1` when the homepage is built, or a visually hidden H1 with the site name. |
| "Beyond the Blueprint." | At 1440px it is a `<p>` styled as an H2. At 768px and 390px it is an H2. | Always an H2 in our build. |
| "Featured Projects" | At 1440px it is an H2 containing a `<span>` with the heading text. At 390px the text is not a single leaf element (likely split by a line break). | Always an H2. Check the text at build time. |
| "Join Our Team" | H2 at 1440px and 1280px, H3 at 768px and 390px. | One level, H2 (it is a section heading). |
| Services card titles | H3 in every width (40px desktop, 28px mobile). | H3 with the card-title role. |
| Process titles | H3 at every width, 24px. | H3 with the h4 role (24px). |
| Header menu | Desktop nav links at 1280px and 1440px. Only the "Menu" control at 768px and 390px. | Same breakpoint as ours (1200px). |
| "10th Year of BimgrafX" | Seen at the top of the page (header area) at all widths, once in a band and once in the header. | Not built. Decide whether it is a CMS setting. |

---

## 4. Content captured

All copy is in `frontend/src/content/website/`. Each file cites this reference. Summary of what was captured per section, and which items are not yet captured:

| Section | Captured | Not captured |
| --- | --- | --- |
| Hero | Subtitle, "80+ Clients trust us…", CTA "Start a Project" → /contact | The hero image, client logos (assets) |
| About | Eyebrow, H2, lead, four counters, "More about us" → /about | Team photos (assets) |
| Events | Section copy (eyebrow, H2, lead, filter labels "All events / Upcoming / Past events", "FOLLOW US ON INSTAGRAM") | The event record (date 17 JUL 2026, "EXHIBITION · USA", title, description, location "Gaylord Palms Resort, Kissimmee, Florida", link "Event details") is not in static data yet. Decided: events are static data, and records are added when the section is built. |
| Featured projects | Heading, "View More Projects" → /projects. Project names and years: Manjeera Trinity Corporate 2025, SKI Resort 2025, Luxury Hospital 2024, Amazon Data Center 2026, Deira Mall 2024 | These come from the CMS, not from static data. Use this list only to check the seed data. |
| Services | Four cards: titles, summaries, five capabilities each, the "Read More" link (target "./") | Card images (none were visible) |
| Process | Four steps: number, title, summary, sub-label | Process illustrations (assets; the reference shows isometric drawings) |
| Team | Intro, four leaders with titles and locations | Photos |
| FAQ | Intro, eight question-and-answer pairs | Accordion behaviour (not inspected) |
| Careers | Heading, body (with missing words, see §5), "Join us" | Careers page destination |
| Blog | Heading, lead, "All articles" → /blog, four dated posts | Post content is from the CMS. The four dated sample posts are placeholders in the reference. |
| Offices | Three offices: address, phone, email | Map links (the reference points them at the home page) |
| Footer | Headline "Open To New Projects And Collaboration.", "Get in Touch", navigation (About us, Our Portfolio, Services, Insights, Contact), building types (nine), service links (four), copyright "©2026" | Newsletter backend (none exists). Social links belong in CMS settings. The reference's "Designed by" credit is not copied. |

---

## 5. Conflicts and open questions

1. **Client count.** The hero says "80+ Clients", the About counter says "25+ Clients". (`company.ts`, `heroStatistic.note`). Kept provisional until the client confirms.
2. **Founding year and experience.** The team copy says "since 1997". The About copy says "10 years of BIM expertise". The reference also shows a "10th Year of BimgrafX" badge. (`company.ts`, `companyHistory.note`). Kept provisional until the client confirms.
3. **Careers copy.** The reference text reads "At , we're always looking … the future of  industry". The company name and one word are missing in the capture. The data file fills them with "Bimgrafx" and "the industry". Kept provisional until the Careers page content is approved. (`section-copy.ts`, `careersCopy.note`)
4. **Service title.** Resolved: the public display name is "As-built Modelling". The CMS name stays "As-built". (`services.ts`)
5. **Service slugs.** Resolved: matched to the CMS seed (`cad`, `design-bim`, `construction-bim`, `as-built`). No services were created. (`services.ts`)
6. **Footer social links.** The reference's YouTube and Facebook links go to behance.net, which looks like a placeholder. Not copied.
7. **Route names.** The reference links "View More Projects" to `./projects`, "Our Portfolio" to `./`, and several CTAs to `./`. Confirmed routes: `/about`, `/contact`, `/what-we-offer`, `/blog`, `/about#team`, `/inner-events-page` (events). `/portfolio` and `/projects` are assumptions.
8. **Events.** Decided: static data. No CMS module or table.
9. **Newsletter.** Field and button exist in the footer. Decided: not built at this stage (no backend).
10. **Yellow `#ffdd00` and `Roboto Condensed`.** Each seen in one or two places. Role not confirmed.

---

## 6. Not captured

- The header menu overlay (clicking "Menu" did not open it in the earlier pass). Re-check with a ref-based click.
- Hover states and transition timings. Measure with hover and a frame-by-frame capture.
- The featured-projects carousel behaviour and the blog cards' layout (not measured).
- Scroll-linked motion and the exact reveal timing.
- Image assets: hero, logos, team photos, project images, process illustrations. These must be supplied.
