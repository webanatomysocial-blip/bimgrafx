# Public website plan

Status: Phase 1 (foundation) complete. The next phase builds the homepage. See [PUBLIC-DESIGN-SYSTEM.md](PUBLIC-DESIGN-SYSTEM.md) for tokens, primitives and styling rules.

Written for: developers building the public pages and the content team setting up CMS data.

---

## 1. Principles

- **Server components by default.** Client components only for interaction (menu, animation wrappers, smooth scroll).
- **CMS content, never hardcoded.** Section headings, body text, names and links come from the CMS or from settings. The reference's copy is not copied into components. A component may have a placeholder that is clearly labelled as one.
- **Custom CSS and CSS Modules.** No Tailwind in the public site.
- **Read from the existing cached layer.** Every public read goes through `src/lib/cms/cached.ts`. Do not add another fetch client.
- **Accessible by default.** Semantic HTML, one `h1` per page, labelled regions, reduced motion respected.

---

## 2. Global components (foundation status)

| Component | Status | Remaining work |
| --- | --- | --- |
| Root layout (`(website)/layout.tsx`) | Done | None |
| Skip link | Done | None |
| Header (desktop nav, mobile menu) | Done, placeholder logo | Supply logo. Confirm nav routes. Confirm desktop/mobile breakpoint (assumed 1200px). Check the reference's menu overlay (not inspected). |
| Footer | Structure done | Footer copy and contact details from settings. Footer padding and colours to be measured. |
| Smooth scroll (Lenis) | Done | Confirm behaviour with the first sticky section |
| Navigation source | Static list (`layout/navigation.ts`) | Move to CMS settings when the navigation becomes editable |
| SEO defaults | Not yet wired | Use `settings.defaultSeoTitle` and `defaultSeoDescription` in `generateMetadata` on each page |
| 404 page | Default Next.js page | Build a public 404 inside `(website)` with the header and footer |
| Loading and error states | Not built | Add `loading.tsx` and `error.tsx` in `(website)` once pages fetch data |

---

## 3. Homepage section breakdown

Order follows the reference. Copy is not reproduced. The data column names the CMS source.

| # | Section | Reference structure | Components | Data source | Animation |
| --- | --- | --- | --- | --- | --- |
| 1 | Hero | Full-bleed photo, wordmark, subtitle, client stat, client logo row, "Start a Project" CTA | `home/Hero` (Button, ImageWrapper, Parallax) | `settings` (site name, subtitle, client stat); client logos from media; hero image from media | Parallax on the photo; `mask` reveal on the title; `fade` on the CTA |
| 2 | About | Eyebrow, H2, lead, four stat counters, "More about us" link to `/about` | `home/About` (SectionHeading, Grid, `type-stat`) | Settings or a homepage content entry (see section 5) | `stagger` on stats; counter count-up is a candidate, to add only if the reference does it |
| 3 | Events | Eyebrow, H2, lead, Instagram link, filters, event card (date, type, title, description, location, "Event details") | `home/Events` (filters, card) | Event content type. **Not in the CMS.** See section 5. | `fade` |
| 4 | Featured projects | H2, "View More Projects" link, carousel of project cards | `home/FeaturedProjects` (Grid, ImageWrapper, carousel) | `getProjects({ featured: true })` | `clip` reveal on images; carousel is client-side |
| 5 | Services | Eyebrow, H2, lead, "View all services" link, four service cards with number, description and five bullets | `home/Services` (Grid 2 columns at 1440px, cards) | `getServices()`; a short description per service from the service record | `stagger` on cards; sticky heading is a candidate if the reference shows one |
| 6 | Process | Eyebrow, H2, lead, "Get in Touch" to `/contact`, four steps with sub-labels | `home/Process` (Grid 4 columns, stepped heights) | Process steps: **no CMS type yet.** See section 5. | `stagger` |
| 7 | Team | Eyebrow, H2, lead, "View the team" to `/about#team`, leader cards | `home/Team` (Grid, ImageWrapper) | Team members: **no CMS type yet.** See section 5. | `clip` on photos |
| 8 | FAQ | Eyebrow, H2, "Ask a question" link, accordion | `home/Faq` (native `details`/`summary`) | FAQ: **no CMS type yet.** See section 5. | None |
| 9 | Careers | Eyebrow, H3, lead, "Join us" link, mint card | `home/Careers` (mint card) | Careers copy: settings or a content entry. | `fade` |
| 10 | Blog | Eyebrow, H2, "All articles" link to `/blog`, four article cards with dates | `home/Latest` (Grid of cards) | `getBlogs({ featured: true, limit: 4 })`, falling back to `getBlogs({ limit: 4 })` if fewer are featured | `stagger` |
| 11 | Offices | Eyebrow, three offices with address, phone, email, "Get directions" | `home/Offices` (Grid 3 columns) | Offices: **no CMS type yet.** See section 5. | None |
| 12 | Footer | Links and copyright. Headline and contact block are CMS content. | `layout/Footer` | `settings` for contact and social links | None |

### Section build order (within the homepage phase)

1. Hero (sets the tone and exercises Parallax and the title reveal)
2. Services (needs `getServices`, the most-used primitives)
3. Featured projects (needs `getProjects` with `featured`, carousel)
4. Latest articles (needs `getBlogs`)
5. About, Process, Team, FAQ, Careers, Offices (mostly static structure; content from the CMS as it becomes available)
6. Events (needs its content type)

Each section is built, checked at the nine widths, and reviewed for console errors before the next one starts.

---

## 4. Inner pages

| Route | Purpose | Data | Status |
| --- | --- | --- | --- |
| `/about` | About, team (`#team`) | Team and about content (see section 5) | Not started |
| `/what-we-offer` | Services list | `getServices()` | Not started |
| `/portfolio` (assumed) | Portfolio list with filters (country, year, category, service) | `getProjects` with query, `getProjectCategories`, `/api/projects/filters` | Not started |
| `/portfolio/[slug]` (assumed) | Project detail with gallery | `getProject(slug)`, `getRelatedProjects(slug)` | Not started |
| `/blog` | Article list with pagination, category and tag filters | `getBlogs(query)`, `getBlogCategories()` | Not started |
| `/blog/[slug]` | Article detail, related articles, metadata from SEO fields | `getBlog(slug)`, `getRelatedBlogs(slug)` | Not started |
| `/inner-events-page` | Events list (reference route) | Event content type | Not started, needs content type |
| `/contact` | Contact form and office details | Settings; form posts to a route to be decided | Not started, needs a decision on the form backend |

Each inner page needs: a metadata function (title, description, canonical, Open Graph image from the CMS), an empty state, a loading state, a not-found state, and an error state. A 404 from the public API returns `null` from the cached functions, so `notFound()` is the right response for a missing article or project.

---

## 5. CMS integration points

### Existing, used as is

| Function (`src/lib/cms/cached.ts`) | API | Cache |
| --- | --- | --- |
| `getBlogs(query)` | `GET /api/blogs` | 60s, tag `blogs` |
| `getBlog(slug)` | `GET /api/blogs/:slug` | 60s, tag `blogs` and `blog:<slug>` |
| `getRelatedBlogs(slug, limit)` | `GET /api/blogs/:slug/related` | 60s |
| `getBlogCategories()` | `GET /api/blogs/categories` | 300s |
| `getProjects(query)` | `GET /api/projects` | 60s, tag `projects` |
| `getProject(slug)` | `GET /api/projects/:slug` | 60s, tag `projects` and `project:<slug>` |
| `getRelatedProjects(slug)` | `GET /api/projects/:slug/related` | 60s |
| `getProjectCategories()` | `GET /api/projects/categories` | 300s |
| `getServices()` | `GET /api/services` | 300s, tag `services` |
| `getSettings()` | `GET /api/settings` | 300s, tag `settings` |

Featured content: `getBlogs({ featured: true })` and `getProjects({ featured: true })`. Both are supported by the public API (confirmed in `backend/src/validators/projects.validator.ts`, `publicProjectListQuery`). `docs/API.md` has been corrected to list the parameter.

Relative media URLs: `url` and `thumbnailUrl` are `/uploads/...` paths, served through the Next rewrite to the backend. Use `next/image` with those paths. Media details are in `docs/FRONTEND-INTEGRATION.md` section 5.

SEO: `seo` fields on blog and project records, falling back to settings defaults. See `docs/FRONTEND-INTEGRATION.md` section 7.

### Gaps: content the reference shows that the CMS does not model yet

These sections need a decision before they are built. The options are a new content type, or a fixed content entry in settings.

| Content | Used by | Options |
| --- | --- | --- |
| Events (date, type, title, description, location, link) | Events section, events page | New content type |
| Process steps (label, sub-label, description) | Process section | Settings entry (small, fixed list of four) |
| Team members (name, title, photo, order) | Team section, `/about#team` | New content type, or a settings list |
| FAQ (question, answer, order) | FAQ section | New content type |
| Offices (name, address, phone, email, map link) | Offices section, footer, contact page | Settings list |
| Stat counters (label, value) | About section, hero stat | Settings list |
| Careers copy and link | Careers section | Settings entry |
| Homepage hero copy (subtitle, client stat), client logos | Hero | Settings and media |

Recommendation: add the offices, stats and process steps as settings lists first, because they are small and fixed. Add events, team and FAQ as content types when their sections are built, since they need ordering, publishing and images. This does not change the existing API contracts.

Until a gap is resolved, the section renders nothing for that content and logs nothing. It does not show invented text.

---

## 6. Animation requirements by section

| Section | Motion | Reduced motion |
| --- | --- | --- |
| Header | None (sticky) | Same |
| Hero | Parallax on the photo (speed ≤ 8). Title `mask` reveal on load. | Parallax off, title visible |
| About | `stagger` on stat items | Visible |
| Services | `stagger` on cards. Check the reference for a sticky heading before adding one. | Visible |
| Featured projects | `clip` reveal on each image. Carousel uses CSS scroll-snap, with GSAP only if needed. | Visible |
| Latest articles | `stagger` on cards. Hover: image scale, through CSS transition. | Visible, no scale |
| Process, Team, Offices | `fade` or `clip` on images | Visible |
| Footer | None | Same |

Rules: animate transform and opacity only, use `Reveal`, do not add timelines unless a sequence needs them, and keep mobile motion to the basic fade. Whether the reference uses more motion on mobile is not known yet; confirm when the 390px capture is made.

---

## 7. Development sequence

Phase 2 (homepage), in order:

1. Capture the reference at 768px and 390px (section order and layout). Measure the menu overlay, the button box, the card colours and the featured heading at 1200px. Update the design system doc.
2. Build `home/Hero`. Confirm the logo and hero image assets.
3. Build `home/Services` with `getServices()`.
4. Build `home/FeaturedProjects` with `getProjects({ featured: true })`.
5. Build `home/Latest` with `getBlogs`. Add the empty and error states.
6. Settle the content-model decisions in section 5 (offices, stats, process as settings; events, team, FAQ as content types). Build the remaining homepage sections.
7. Wire SEO metadata for the homepage from settings.
8. Run the full check list for each section: typecheck, lint, production build into a separate output folder, console errors, the nine widths, reduced motion.

Phase 3 (inner pages): About, Services, Portfolio (list and detail), Blog (list and detail), Contact, Events, then the 404 and error pages.

Phase 4 (hardening): axe scan of every public page, keyboard-only pass, performance budget check (images, fonts, JavaScript for public routes), and a review of the animation budget on low-powered devices.

---

## 8. Open decisions for the client

1. Confirm the public route names (`/portfolio`, `/what-we-offer`, `/blog`, `/contact`, `/inner-events-page`).
2. Supply the logo (SVG) and the hero photo.
3. Confirm the contact form destination (email, CRM, or the backend). The backend has no public contact endpoint today.
4. Confirm the content model for events, team and FAQ (section 5).
5. Confirm whether the admin's `.claude/settings.local.json` line in `.gitignore` should stay (open since the consolidation step).
