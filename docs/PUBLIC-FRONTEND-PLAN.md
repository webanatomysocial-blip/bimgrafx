# Public website plan

Status: Phase 1 (foundation) complete. Static content files are in place. The homepage sections are NOT built yet; they come one at a time, each checked against the reference before the next starts.

Reference measurements and copy sources: [REFERENCE-CAPTURE.md](REFERENCE-CAPTURE.md). Tokens, primitives and styling rules: [PUBLIC-DESIGN-SYSTEM.md](PUBLIC-DESIGN-SYSTEM.md).

Written for: developers building the public pages, and the client who confirms the content.

---

## 1. Principles

- **Server components by default.** Client components only for interaction (menu, animation wrappers, smooth scroll).
- **Two content sources, kept apart.**
  - **Dynamic (CMS):** blog posts, portfolio projects, categories, services list, site settings. Read through `src/lib/cms/cached.ts`.
  - **Static (typed files):** team, FAQs, process steps, company history, statistics, service descriptions, offices, section copy and navigation. Stored in `src/content/website/`.
- **No new CMS modules or tables** at this stage. The static content is intentionally not in the database.
- **Public API, caching and revalidation are unchanged.** Static content is not cached or revalidated: it is code, so a change is a deploy.
- **Custom CSS and CSS Modules.** No Tailwind in the public site.
- **Accessible by default.** Semantic HTML, one `h1` per page, labelled regions, reduced motion respected.

---

## 2. Static content (`src/content/website/`)

| File | Content | Items | Open notes (see REFERENCE-CAPTURE §5) |
| --- | --- | --- | --- |
| `types.ts` | Types for all static content | — | — |
| `navigation.ts` | Header and footer navigation, building types, footer service links | 5 nav, 9 building types, 4 service links | Footer service links point at existing routes. Confirm them. |
| `section-copy.ts` | Headings, lead text and link labels for each section, plus the footer headline | 12 section copies | Careers body has missing words in the reference; filled in and flagged. |
| `team.ts` | Leadership intro and four leaders | 4 | Photos not supplied (`photo: null`). |
| `faqs.ts` | FAQ intro and eight questions | 8 | — |
| `process.ts` | Four process steps with sub-labels | 4 | Step illustrations are assets. |
| `company.ts` | Company history (founded year, years of expertise), hero statistic, about counters | 1 history, 1 hero stat, 4 counters | **Conflicts:** 80+ vs 25+ clients; 1997 vs "10 years". |
| `services.ts` | Four service descriptions with capabilities | 4 | Slugs match the CMS services seed. Display title "As-built Modelling"; the CMS name stays "As-built". |
| `offices.ts` | Three offices: address, phone, email | 3 | Map links are not known. |
| `index.ts` | Single import point (`@/content/website`) | — | — |

Rules for these files:

- Every item is copied from the reference and marked provisional in the file header. Confirm each item with the client before launch.
- A value with a known conflict or gap has a `note`. Do not remove the note until the client confirms.
- Keep the copy in the file, not in the component. Components only render the data.
- If an item later moves to the CMS, change the file's export to a fetch in one place. Components keep their props.

---

## 3. Global components (foundation status)

| Component | Status | Remaining work |
| --- | --- | --- |
| Root layout (`(website)/layout.tsx`) | Done | None |
| Skip link | Done | None |
| Header and menu panel | Done (refinement round). Fixed header with the original logo, "Menu" panel (two columns at 1200px and up, one column below) with the original photo and the reference menu icon. Social glyphs for Instagram, YouTube, Facebook and WhatsApp. | Confirm the routes marked as text in `navigation.ts`. X and LinkedIn glyphs are missing. See [REFERENCE-GLOBAL-COMPONENTS.md](REFERENCE-GLOBAL-COMPONENTS.md) and [PUBLIC-ASSETS.md](PUBLIC-ASSETS.md). |
| Footer | Done (refinement round): dark CTA with "Get in Touch", dark navigation with back to top (through Lenis), light brand strip with the four original logos, dark bottom bar. Social links and contact from CMS settings. | Newsletter not built (no backend, as approved). Legal labels are text until the pages exist. The mobile footer was not present in the reference DOM; the mobile layout is our own. |
| Smooth scroll (Lenis) | Done | Confirm behaviour with the first sticky section |
| SEO defaults | Not yet wired | Use `settings.defaultSeoTitle` and `defaultSeoDescription` in `generateMetadata` for each page |
| 404 page | Default Next.js page | Build a public 404 inside `(website)` with the header and footer |
| Loading and error states | Not built | Add `loading.tsx` and `error.tsx` in `(website)` once pages fetch data |

---

## 4. Homepage section breakdown

Order follows the reference. The data column names the source. "Static" means `src/content/website/`. "CMS" means `src/lib/cms`.

| # | Section | Components | Data | Animation |
| --- | --- | --- | --- | --- |
| 1 | Hero (built as the minimum for the intro) | `home/Hero`: wordmark (intro target), description, static client row, Button. The stat is left out until the client count is confirmed | Static: subtitle, CTA, `heroStatistic`. CMS or media: hero photo, client logos. | Parallax on the photo; mask reveal on the subtitle; fade on the CTA |
| 2 | About | `home/About`: SectionHeading, four counters, TextLink | Static: `aboutCopy`, `aboutStatistics`, `companyHistory.intro` | Stagger on counters |
| 3 | Events | `home/Events`: filters, event card | Not built. Events are static data (decided, §6); event records are added when the section is built. Section copy is static (`eventsCopy`). | Fade |
| 4 | Featured projects | `home/FeaturedProjects`: heading, carousel, cards | CMS: `getProjects({ featured: true })`. Heading and link static (`featuredProjectsCopy`). | Clip reveal on images |
| 5 | Services | `home/Services`: heading, four stacked cards with five capabilities each | Static: `servicesCopy`, `services`. Slugs match the CMS seed. | Stagger on cards |
| 6 | Process | `home/Process`: heading, four steps, Button (blue band) | Static: `processCopy`, `processSteps` | Stagger on steps |
| 7 | Team | `home/Team`: heading, four leader cards, TextLink | Static: `teamCopy`, `teamIntro`, `teamMembers` | Clip reveal on photos (once supplied) |
| 8 | FAQ | `home/Faq`: heading, native `details`/`summary` accordion | Static: `faqCopy`, `faqIntro`, `faqs` | None |
| 9 | Careers | `home/Careers`: mint card, heading, body, Button | Static: `careersCopy` | Fade |
| 10 | Blog | `home/Latest`: heading, four article cards | CMS: `getBlogs({ featured: true, limit: 4 })`, falling back to `getBlogs({ limit: 4 })`. Heading static (`blogCopy`). | Stagger on cards |
| 11 | Offices | `home/Offices`: three office columns (stacked below 1200px) | Static: `officesCopy`, `offices` | None |
| 12 | Footer | `layout/Footer` (CTA, navigation, brand strip, bottom bar) and `shared/OfficeLocations` above it | Static: `footerCopy`, `footerBuildingTypes`, `footerServiceLinks`, `footerBrands`, `offices`. CMS settings: social links, contact. | None (see [PUBLIC-MOTION-SPEC.md](PUBLIC-MOTION-SPEC.md)) |

### Build order

1. Hero: sets the tone and exercises Parallax and the title reveal.
2. Services: static, and the most-used primitives.
3. Featured projects: CMS `getProjects` with `featured`, plus the carousel.
4. Latest articles: CMS `getBlogs`.
5. About, Process, Team, FAQ, Careers, Offices: static.
6. Events: once the event records are supplied.

Each section is built and checked at the nine widths (320, 375, 390, 480, 768, 1024, 1280, 1440, 1920), with no console errors and no horizontal overflow, before the next one starts.

---

## 5. Inner pages

| Route | Purpose | Data | Status |
| --- | --- | --- | --- |
| `/about` | About, team (`#team`), history | Static: `companyHistory`, `teamMembers`, `teamIntro` | Not started |
| `/what-we-offer` | Services list | Static: `services`. Services list also available from CMS `getServices()`. | Not started. Decide which source to use (see §6). |
| `/portfolio` (assumed) | Portfolio list with filters (country, year, category, service) | CMS: `getProjects` with query, `getProjectCategories`, `/api/projects/filters` | Not started |
| `/portfolio/[slug]` (assumed) | Project detail with gallery | CMS: `getProject(slug)`, `getRelatedProjects(slug)` | Not started |
| `/blog` | Article list with pagination, category and tag filters | CMS: `getBlogs(query)`, `getBlogCategories()` | Not started |
| `/blog/[slug]` | Article detail, related articles, metadata from SEO fields | CMS: `getBlog(slug)`, `getRelatedBlogs(slug)` | Not started |
| `/inner-events-page` (reference route) | Events list | Event content (§6) | Not started. Static event records (§6). |
| `/contact` | Contact form and offices | Static: `offices`. Form destination still open (§6). | Not started |

Each inner page needs a metadata function (title, description, canonical, Open Graph image from the CMS), an empty state, a loading state, a not-found state and an error state. A 404 from the public API returns `null` from the cached functions, so `notFound()` is the right response for a missing article or project.

---

## 6. CMS and content integration

### Existing, used as is (unchanged by this phase)

| Function (`src/lib/cms/cached.ts`) | API | Cache |
| --- | --- | --- |
| `getBlogs(query)` | `GET /api/blogs` | 60s, tag `blogs` |
| `getBlog(slug)` | `GET /api/blogs/:slug` | 60s, tags `blogs` and `blog:<slug>` |
| `getRelatedBlogs(slug, limit)` | `GET /api/blogs/:slug/related` | 60s |
| `getBlogCategories()` | `GET /api/blogs/categories` | 300s |
| `getProjects(query)` | `GET /api/projects` | 60s, tag `projects` |
| `getProject(slug)` | `GET /api/projects/:slug` | 60s, tags `projects` and `project:<slug>` |
| `getRelatedProjects(slug)` | `GET /api/projects/:slug/related` | 60s |
| `getProjectCategories()` | `GET /api/projects/categories` | 300s |
| `getServices()` | `GET /api/services` | 300s, tag `services` |
| `getSettings()` | `GET /api/settings` | 300s, tag `settings` |

- **Featured content:** `getBlogs({ featured: true })` and `getProjects({ featured: true })`. Both are accepted by the public API (`publicProjectListQuery` in `backend/src/validators/projects.validator.ts`).
- **Media:** `url` and `thumbnailUrl` are `/uploads/...` paths, served through the Next rewrite. Use `next/image` with them. See `docs/FRONTEND-INTEGRATION.md` section 5.
- **SEO:** `seo` fields on blog and project records, with settings defaults as fallbacks. See `docs/FRONTEND-INTEGRATION.md` section 7.

### Static content: decided

Team members, FAQs, process steps, company history, statistics, service descriptions and office information are static for now, in `src/content/website/`. This was your decision. No database tables or CMS modules are added for them.

If the client later wants to edit them without a deploy, the change is to move one file's export to a fetch. Do that as its own task, with its own API contract and tests.

### Decisions and open items

| Content | Used by | Options |
| --- | --- | --- |
| Events (date, type, title, description, location, link) | Events section, `/inner-events-page` | Decided: static data. No new CMS module or table. |
| Service list source | Services section, `/what-we-offer` | Slugs confirmed against the CMS seed. Static descriptions are keyed by slug. Whether the section reads names from `getServices()` is still open. |
| Contact form destination | `/contact` | The backend has no public contact endpoint. Options: email, a new endpoint, or a third-party form. |
| Newsletter (footer) | Footer | Decided: not built at this stage. No backend functionality. |
| Social links | Footer | CMS settings already have `socialLinks`. Use them. |

---

## 7. Animation requirements by section

| Section | Motion | Reduced motion |
| --- | --- | --- |
| Header | None (sticky) | Same |
| Hero | Parallax on the photo (speed ≤ 8). Subtitle mask reveal on load. | Parallax off, text visible |
| About | Stagger on counters | Visible |
| Services | Stagger on cards. Check the reference for a sticky heading before adding one. | Visible |
| Featured projects | Clip reveal on each image. Carousel: CSS scroll-snap, with GSAP only if needed. | Visible |
| Latest articles | Stagger on cards. Hover: image scale, CSS transition. | Visible, no scale |
| Process, Team, Offices | Fade or clip on images | Visible |
| Footer | None | Same |
| Internal page navigation | Curtain: cover 350 ms, reveal 450 ms (proposed, not in the reference, see PUBLIC-MOTION-SPEC §3a) | No curtain; route change still happens in-app |

Rules: animate transform and opacity only, use `Reveal`, do not add timelines unless a sequence needs them, and keep mobile motion to the basic fade. Whether the reference uses more motion on mobile is not known yet. Confirm from the 390px capture.

---

## 8. Development sequence

Phase 2 (homepage), in order:

1. Hero. Confirm the logo and hero image assets first. Check the header menu overlay.
2. Services, from the static data and the CMS service list.
3. Featured projects, from `getProjects({ featured: true })`.
4. Latest articles, from `getBlogs`. Add the empty and error states.
5. About, Process, Team, FAQ, Careers, Offices.
6. Events, once the content decision is made.
7. Wire SEO metadata for the homepage from settings.
8. For each section: typecheck, lint, production build into a separate output folder, console errors, the nine widths, and reduced motion.

Phase 3 (inner pages): About, Services, Portfolio (list and detail), Blog (list and detail), Contact, Events, then the 404 and error pages.

Phase 4 (hardening): axe scan of every public page, keyboard-only pass, a performance budget check (images, fonts, JavaScript for public routes), and an animation review on low-powered devices.

---

## 9. Open decisions for the client

1. Confirm the public route names: `/portfolio`, `/what-we-offer`, `/blog`, `/contact`, `/inner-events-page`, `/projects`.
2. Supply the logo (SVG) and the hero photo, plus team photos and client logos.
3. Confirm the contact form destination.
4. Supply the event records (static data, decided).
5. Confirm each static item in `src/content/website/`, especially the conflicts in REFERENCE-CAPTURE §5.
6. Whether the reference's "10th Year of BimgrafX" badge is a CMS setting.

## 13. Refinement round status

- Original assets are in `frontend/public/assets` and listed in [PUBLIC-ASSETS.md](PUBLIC-ASSETS.md).
- The homepage intro and the minimum hero are built. Timing and behaviour are in [PUBLIC-MOTION-SPEC.md](PUBLIC-MOTION-SPEC.md).
- The architectural grid is a reusable component (`shared/ArchitecturalGrid`), used only on solid sections.
- The office section (`shared/OfficeLocations`) is mounted in the website layout, above the footer.
- Homepage sections 2 to 12 are not started, as approved.
