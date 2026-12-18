# Public website assets

Manifest of the original assets taken from the approved public reference (https://bimgrafxv2.framer.website/version-2). Files live under `frontend/public/assets/`, not in the CMS upload directory.

Rules followed:
- Only publicly served reference files were downloaded, with no access restriction bypassed.
- Originals are used as they are, except where the file is large. Large raster files have a WebP copy that is served, and the original dimensions are kept here.
- No logo is redrawn, recoloured, or set in a font. No stock or AI image stands in for a reference asset.
- The served site does not request `framerusercontent.com` or any other reference host. Original URLs are listed only for the record.
- The reference uses PNG for every logo. No SVG logo was found in the reference DOM, so none is used.

## Reuse

These files were taken from the reference. Before launch, the client must confirm in writing that they may be reused on the public site. Until then they stay in the repo as working assets.

## Brand

| Local path | Original URL | Format | Original size | Served size | Usage | Original vs served |
| --- | --- | --- | --- | --- | --- | --- |
| `brand/bimgrafx-wordmark-black.png` | `https://framerusercontent.com/images/RqlZZu2VKBPoPmTikqDgssBtpU.png` | PNG, transparent, black (#000) | 2170 x 725 | 2170 x 725 | Homepage intro: black wordmark, stages 2 to 5 | Original |
| `brand/bimgrafx-wordmark-white.png` | `https://framerusercontent.com/images/1HSiDjabc0mHUH74bBgITL01u8.png` | PNG, transparent, near-white (#FEFDFE) | 2172 x 724 | 2172 x 724 | Hero wordmark (measured intro target), intro stage 6 | Original |
| `brand/bimgrafx-logo-header.png` | `https://framerusercontent.com/images/RHb8ezNIk7oLVpPKVUvIKfncME.png` | PNG, transparent, colour | 260 x 61 | 260 x 61 (shown 124 x 29) | Header logo | Original |
| `brand/bimgrafx-logo-footer.png` | `https://framerusercontent.com/images/rEt3qJ426zypFj1OSMthmxzCeXA.png` | PNG, transparent, colour with "INDIA \| UAE \| USA" | 2124 x 668 | 2124 x 668 (shown 285 x 76 box) | Footer brand strip, first logo | Original |
| `brand/samyog-logo.png` | `https://framerusercontent.com/images/EnuDbLw4rgMEzp7CXZZP4DriS8.png` | PNG, transparent, colour | 2504 x 748 | 2504 x 748 (shown 285 x 76 box) | Footer brand strip, second logo | Original |
| `brand/aec-sastra-logo.webp` | `https://framerusercontent.com/images/wvaM8zCxrAX4WnYOb0qfudtJLcA.webp` | WebP, colour | 2048 x 457 | 2048 x 457 (shown 285 x 76 box) | Footer brand strip, third logo | Original |
| `brand/inovaech-logo.webp` | `https://framerusercontent.com/images/NvnZaQiBiHNCNaCpDVnpsMipjM.png` | Original PNG RGBA (428 KB). Served: lossless WebP | 9157 x 1357 (428 KB) | 1200 x 178 (51 KB) | Footer brand strip, fourth logo | Optimised (lossless WebP at 1200 px; same aspect ratio) |

## Navigation

| Local path | Original URL | Format | Original size | Served size | Usage | Original vs served |
| --- | --- | --- | --- | --- | --- | --- |
| `navigation/menu-photo.webp` | `https://framerusercontent.com/images/EXl0JlTzJS9twKITYYw0f2i3fsY.jpg` | Original JPEG, converted to WebP q85 (served as-is, not through the Next optimiser) | 2400 x 1600 | 2400 x 1600 (143 KB). Was 1200 x 800 (48 KB), which looked soft at the 200 x 312 crop | Menu panel photo (tall glass tower from below, cyan sky). Cover-cropped to 200 x 312 on desktop, `object-position: 50% 50%` | Full resolution, converted |

## Home (hero)

| Local path | Original URL | Format | Original size | Served size | Usage | Original vs served |
| --- | --- | --- | --- | --- | --- | --- |
| `home/hero/hero-aerial.webp` | `https://framerusercontent.com/images/VhxOSV0HCWX8EF2abDWNNgKFco.png` | Original PNG (722 KB). Served: WebP q85 | 1672 x 941 | 1672 x 941 (291 KB) | Hero photo (dusk aerial coastline). Covers the hero; preloaded | Optimised (format only, no resize). The reference shows it at 1425 x 900, so it is not upscaled. |

## Clients (hero row)

| Local path | Original URL | Format | Original size | Served size | Usage | Original vs served |
| --- | --- | --- | --- | --- | --- | --- |
| `clients/wme.png` | `https://framerusercontent.com/images/ucMRLB71bGd92ctFTccG6s4gwoo.png` | PNG, transparent, white | 2172 x 724 | Original | Hero client row (WME) | Original |
| `clients/woods-bagot.png` | `https://framerusercontent.com/images/aXBhdtJwTzRjyF1SoVGEpl2iM4.png` | PNG, transparent, white | 2172 x 724 | Original | Hero client row (Woods Bagot) | Original |
| `clients/dlr-group.png` | `https://framerusercontent.com/images/ydKAwFBdjilc8OyrE70BX8cpZOI.png` | PNG, transparent, white | 2172 x 724 | Original | Hero client row (DLR Group) | Original |
| `clients/tata.png` | `https://framerusercontent.com/images/4RzfALoVHzpv0trWPOpZcSYg4.png` | PNG, transparent, white | 1536 x 1024 | Original | Hero client row (TATA) | Original |
| `clients/al-arabia.png` | `https://framerusercontent.com/images/3mM9q7UTqEVWBtBljk126QDo.png` | PNG, transparent, white | 1774 x 887 | Original | Hero client row (Al Arabia Electro Mechanical) | Original |
| `clients/egis-group.png` | `https://framerusercontent.com/images/ehg0wVi1NCjRTDJMTlxSSDmKpKs.png` | PNG, transparent, white | 1536 x 1024 | Original | Hero client row (Egis Group, as displayed) | Original |

## Locations (office icons)

| Local path | Original URL | Format | Original size | Served size | Usage | Original vs served |
| --- | --- | --- | --- | --- | --- | --- |
| `locations/office-icon-india.png` | `https://framerusercontent.com/images/sCND6WKEmGfhZUOIT6quyC5eQU.png` | PNG, black line art | 1261 x 1247 | Original (36 x 36 shown) | Office section, India. Landmark: India Gate (inferred) | Original |
| `locations/office-icon-uae.png` | `https://framerusercontent.com/images/JyU52ufjp4sRqi4JOVbytGkFs.png` | PNG, black line art | 1261 x 1247 | Original (36 x 36 shown) | Office section, UAE. Landmark: Burj Khalifa (inferred) | Original |
| `locations/office-icon-usa.png` | `https://framerusercontent.com/images/iVRxhMphpNUwFcx6rhzHXKfAI.png` | PNG, black line art | 1024 x 1536 | Original (36 x 36 shown) | Office section, USA. Landmark: Statue of Liberty (inferred) | Original |

The landmark-to-office mapping is inferred. Confirm it against the office copy in `content/website/offices.ts`.

## Icons

| Local path | Original | Format | Usage | Notes |
| --- | --- | --- | --- | --- |
| `icons/cta-arrow.svg` | Reference sprite symbol `2047441354` (right arrow, stroke 2, round caps) | SVG, stroke `#222a35` | CTA arrow block (`Button`), and the "Get directions" arrow | Original vector path, colour sampled from the reference CTA (`#222a35`). Rendered at 18 x 18. |
| `icons/back-to-top.svg` | Reference sprite symbol `1247979269` (up arrow with stem, stroke 2) | SVG, stroke `#ffffff` | Footer back-to-top square | Original vector paths. Rendered at 18 x 18 inside the 48px square. |
| `icons/social/instagram.svg` | Reference sprite symbol `942143898` (rounded square with ring) | SVG, fill `#000` (inverted to white in CSS) | Social link, when the CMS URL or label contains "instagram" | Verified against the symbol paths. |
| `icons/social/youtube.svg` | Reference sprite symbol `3761207643` (play in a rounded shape) | SVG | Social link, "youtube" | Verified against the symbol paths. |
| `icons/social/linkedin.svg` | Reference sprite symbol `4033599021` (rounded square with "in") | SVG | Social link, "linkedin" | Added in this round. Before this, the LinkedIn artwork was wrongly saved as `facebook.svg`. |
| `icons/social/facebook.svg` | Reference sprite symbol `1426455308` (a plain ring with a dot) | SVG | Social link, "facebook"; the reference's Facebook slot in the menu | Replaces the LinkedIn file that had this name. The reference's glyph here is a plain circle, not the Facebook "f". **Client to confirm** whether this is the intended Facebook icon. |
| `icons/social/whatsapp.svg` | Reference sprite symbol `207206324` (speech bubble with handset) | SVG | Social link, "whatsapp" | Verified against the symbol paths. |

The menu toggle square is not a file. It is drawn inline in `SiteMenu.tsx` from the reference symbol `465907804`, whose plus is exact (a 16.5 px square at 3.75, plus lines at 12, stroke 1.5). The symbol has no visible outline for the square, so its 1 px stroke is measured from the reference header. The former `icons/menu-toggle.svg` was removed because it only held the plus.

Social platforms without a glyph (X and any other) show their CMS label as text. The footer "Follow" list shows the reference's four platform names as text; each becomes a link only when the CMS holds a URL for it.

## Events

| Local path | Original URL | Format | Original size | Served size | Usage | Original vs served |
| --- | --- | --- | --- | --- | --- | --- |
| `events/hero.webp` | `https://framerusercontent.com/images/IM7jiTjliPGTKAV1Zx6XmgHmAgY.jpg` | Original JPEG. Served: WebP q72 | 1600 x 1667 | 1600 x 1667 (423 KB) | Events hero photo. Covers the 1440 x 900 band, centre crop. Preloaded | Optimised (format only, no resize) |
| `events/aia-florida-2026.webp` | `https://framerusercontent.com/images/STXCrvAQbsUEwkEXQNvpBrcXxCk.png` | Original PNG (flyer, flat colours, text). Served: WebP q90 | 2048 x 1148 | 2048 x 1148 (228 KB) | Event card image, AIA Florida 2026. Shown 680 x 382 (16:9, no crop) | Optimised (format only, no resize) |

The event flyer shows the event date, hours, booth and venue as text in the image. The page does not repeat them as text, so they are not verified by the page itself.

## Contact

| Local path | Original URL | Format | Original size | Served size | Usage | Original vs served |
| --- | --- | --- | --- | --- | --- | --- |
| `contact/hero.webp` | `https://framerusercontent.com/images/uBBAplfPyIWicTCsVvWg7UU.jpg` | Original JPEG (650 KB). Served: WebP q80 | 1600 x 2400 | 1600 x 2400 (265 KB) | Contact hero photo (concrete structure). Covers the 1440 x 900 band, centre crop. Preloaded | Optimised (format only, no resize) |
| `contact/map.webp` | `https://framerusercontent.com/images/wdz15Vu8v8jkB2vvEofbqb8k8.png` | Original PNG (274 KB). Served: WebP q88 | 1488 x 1057 | 1488 x 1057 (102 KB) | World map with India, UAE and USA highlighted. Shown at 612 px wide inside a 1px frame | Optimised (format only, no resize) |
| `contact/business-development/vijay-s.webp` | `https://framerusercontent.com/images/HIbnVZBIfjeXb8GCw0l2bMyRXw.webp` | Original JPEG with a .webp name. Served: WebP q85 | 381 x 381 | 381 x 381 (11 KB) | Business development card photo, shown 88 x 108 (cover, top aligned) | Optimised |
| `contact/business-development/naresh-m.webp` | `https://framerusercontent.com/images/kEWKxAgDzxd0sFfYhJqIyfdUqF4.jpg` | Original JPEG (32 KB). Served: WebP q85 | 381 x 381 | 381 x 381 (17 KB) | Business development card photo, shown 88 x 108 | Optimised |
| `contact/business-development/shambaditya-d.webp` | `https://framerusercontent.com/images/eJZdFVwUHSKewnMPoVkoah40zkY.jpg` | Original JPEG (28 KB). Served: WebP q85 | 381 x 381 | 381 x 381 (12 KB) | Business development card photo, shown 88 x 108 | Optimised |

The Follow row uses the existing social icons in `icons/social/`. Business development photos and the map need client confirmation of reuse rights (see Reuse).

## Insights

| Local path | Original URL | Format | Original size | Served size | Usage | Original vs served |
| --- | --- | --- | --- | --- | --- | --- |
| `insights/hero.webp` | `https://framerusercontent.com/images/uXBHd12AQPTMzIadvDo16IMSzfI.jpg` | Original JPEG. Served: WebP q78 | 1600 x 900 | 1600 x 900 (39 KB) | Insights listing hero photo. Covers the 1440 x 900 band, centre crop. Preloaded | Optimised (format only, no resize) |

Article covers and article photos come from the blog CMS, not from Framer. The Framer blog and project pages use demo content, so no demo images are downloaded for them.

## Projects

| Local path | Original URL | Format | Original size | Served size | Usage | Original vs served |
| --- | --- | --- | --- | --- | --- | --- |
| `projects/hero.webp` | `https://framerusercontent.com/images/hQnMD6CMLQhXiMc3FGSu3YdvZj4.jpg` | Original JPEG. Served: WebP q70 | 1600 x 2400 | 1600 x 2400 (460 KB) | Projects listing hero photo (construction frame). Covers the 1440 x 900 band, centre crop | Optimised (format only, no resize) |

Project covers, galleries and related project images come from the portfolio CMS. The Framer project cards and detail page use demo photos, so none are downloaded.


## Services overview

| Local path | Original URL | Format | Original size | Served size | Usage | Original vs served |
| --- | --- | --- | --- | --- | --- | --- |
| `services/overview/hero.webp` | `https://framerusercontent.com/images/RAm9rd5H3FJ1vyG86wAgNenrU.avif` | Original JPEG (file named .avif). Served: WebP q78 | 1170 x 780 | 1170 x 780 (57 KB) | Services hero photo. Covers the 1440 x 900 band. Source is 1170 px wide, so it is shown slightly upscaled, as in the reference | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/pillar-bim-grafx.webp` | `https://framerusercontent.com/images/0SUOI3g9vdX4LAca9EhxYKXKzQ.png` | Original PNG. Served: WebP q78 | 1448 x 1086 | 1448 x 1086 (89 KB) | Our Ecosystem pillar photo. Shown 340 px wide, 331 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/pillar-design.webp` | `https://framerusercontent.com/images/11MwiLjJmisM6fK5qmtatuS8OE.png` | Original PNG. Served: WebP q78 | 972 x 1170 | 972 x 1170 (53 KB) | Our Ecosystem pillar photo. Shown 340 px wide, 331 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/pillar-academy.webp` | `https://framerusercontent.com/images/BY0VkDaSLT6GSQPRcYDxvN8K448.png` | Original PNG. Served: WebP q78 | 972 x 1266 | 972 x 1266 (72 KB) | Our Ecosystem pillar photo. Shown 340 px wide, 331 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/pillar-automation.webp` | `https://framerusercontent.com/images/gtv99bOZnKXsA236I48QyY90Li0.png` | Original PNG. Served: WebP q78 | 1536 x 1024 | 1536 x 1024 (109 KB) | Our Ecosystem pillar photo. Shown 340 px wide, 331 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/service-01-cad.webp` | `https://framerusercontent.com/images/rIjy0DwlLemTQ2s2BTHaMSII2Fg.jpg` | Original JPEG. Served: WebP q78 | 2400 x 1600 | 1600 x 1067 (81 KB) | What We Do photo for this service. Shown 679 px wide, 900 px tall, cover, pinned on desktop | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/service-02-design-bim.webp` | `https://framerusercontent.com/images/NK9CCeVqA1QfjxGwAkHn5lv7QR8.jpg` | Original JPEG. Served: WebP q78 | 1920 x 2880 | 1600 x 2400 (280 KB) | What We Do photo for this service. Shown 679 px wide, 900 px tall, cover, pinned on desktop | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/service-03-construction-bim.webp` | `https://framerusercontent.com/images/yznMxGotqqcgsULHwIRkmlRFPNg.jpg` | Original JPEG. Served: WebP q78 | 1920 x 2880 | 1600 x 2400 (232 KB) | What We Do photo for this service. Shown 679 px wide, 900 px tall, cover, pinned on desktop | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/service-04-as-built.webp` | `https://framerusercontent.com/images/ex3qqvYls9dRO4lkffiTeOs6hI.jpg` | Original JPEG. Served: WebP q78 | 1920 x 2562 | 1600 x 2135 (647 KB) | What We Do photo for this service. Shown 679 px wide, 900 px tall, cover, pinned on desktop | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/service-05-fm-integration.webp` | `https://framerusercontent.com/images/5GcMCRTg01Ii5VQbPtq9sIeO4.avif` | Original JPEG (file named .avif). Served: WebP q78 | 500 x 625 | 500 x 625 (19 KB) | What We Do photo for this service. Shown 679 px wide, 900 px tall, cover, pinned on desktop | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/service-06-4d-bim.webp` | `https://framerusercontent.com/images/Ac7uVD2VOKRPMLbzNTvSH7Z1xk.avif` | Original JPEG (file named .avif). Served: WebP q78 | 687 x 1031 | 687 x 1031 (46 KB) | What We Do photo for this service. Shown 679 px wide, 900 px tall, cover, pinned on desktop | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/service-07-5d-bim.webp` | `https://framerusercontent.com/images/PITpWorXHHzg64bDvpDEfgADQyQ.avif` | Original JPEG (file named .avif). Served: WebP q78 | 687 x 1031 | 687 x 1031 (64 KB) | What We Do photo for this service. Shown 679 px wide, 900 px tall, cover, pinned on desktop | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/service-08-parametric-design.webp` | `https://framerusercontent.com/images/FX4gckz7W0OVrDeNlEcRXYioM4.avif` | Original JPEG (file named .avif). Served: WebP q78 | 687 x 1031 | 687 x 1031 (38 KB) | What We Do photo for this service. Shown 679 px wide, 900 px tall, cover, pinned on desktop | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/service-09-automation.webp` | `https://framerusercontent.com/images/hicO2eTLRPzFdERDLQniZow5s.avif` | Original JPEG (file named .avif). Served: WebP q78 | 500 x 667 | 500 x 667 (20 KB) | What We Do photo for this service. Shown 679 px wide, 900 px tall, cover, pinned on desktop | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/service-10-visualization.webp` | `https://framerusercontent.com/images/DqkxbZCmD5YdlNepIV8QRLFTG0.avif` | Original JPEG (file named .avif). Served: WebP q78 | 687 x 1031 | 687 x 1031 (58 KB) | What We Do photo for this service. Shown 679 px wide, 900 px tall, cover, pinned on desktop | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/industry-residential.webp` | `https://framerusercontent.com/images/8s5hC89Rrsoky5lmJhJoudrsxw.avif` | Original JPEG (file named .avif). Served: WebP q78 | 1167 x 781 | 1167 x 781 (84 KB) | Our Edge card photo, shown 328 px wide, 400 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/industry-retail.webp` | `https://framerusercontent.com/images/bRosUTYbEeHYswrcidREOnrc20.avif` | Original JPEG (file named .avif). Served: WebP q78 | 500 x 375 | 500 x 375 (54 KB) | Our Edge card photo, shown 328 px wide, 400 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/industry-aviation.webp` | `https://framerusercontent.com/images/ME4NduBvWxcIdYnbgKcP0xBuWw.webp` | Original WebP. Served: WebP q78 | 612 x 408 | 612 x 408 (36 KB) | Our Edge card photo, shown 328 px wide, 400 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/industry-industrial.webp` | `https://framerusercontent.com/images/0vJ5DXZoTxnuIiZUtPcFUgOgErk.jpg` | Original JPEG. Served: WebP q78 | 800 x 1020 | 800 x 1020 (106 KB) | Our Edge card photo, shown 328 px wide, 400 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/industry-healthcare.webp` | `https://framerusercontent.com/images/aNX2ONCppUccjftZ4jIkTMFnRc.avif` | Original JPEG (file named .avif). Served: WebP q78 | 687 x 1031 | 687 x 1031 (25 KB) | Our Edge card photo, shown 328 px wide, 400 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/industry-hospitality.webp` | `https://framerusercontent.com/images/FtloGkWlpCRkMMxstTtqfDVqKGI.avif` | Original JPEG (file named .avif). Served: WebP q78 | 500 x 285 | 500 x 285 (26 KB) | Our Edge card photo, shown 328 px wide, 400 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/industry-education.webp` | `https://framerusercontent.com/images/jAtIcpL7iobBDZXw4gGYoC8awo.avif` | Original JPEG (file named .avif). Served: WebP q78 | 500 x 688 | 500 x 688 (18 KB) | Our Edge card photo, shown 328 px wide, 400 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/industry-mixed-use.webp` | `https://framerusercontent.com/images/hy5XkEPecdSclfPOodeNldxwBVs.avif` | Original JPEG (file named .avif). Served: WebP q78 | 500 x 667 | 500 x 667 (12 KB) | Our Edge card photo, shown 328 px wide, 400 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |
| `services/overview/industry-religious.webp` | `https://framerusercontent.com/images/OTiyVIbmzHcFnhDKVqohen8UyU.avif` | Original JPEG (file named .avif). Served: WebP q78 | 764 x 955 | 764 x 955 (57 KB) | Our Edge card photo, shown 328 px wide, 400 px tall, cover | Optimised (format only, resized only when wider than 1600 px) |

The Framer file names end in .avif but the bytes are JPEG. The served files are WebP, converted from the decoded image. Overview copy and the four CMS service descriptions come from the reference and `content/website/services.ts`. The sub-page photos for CAD, Design BIM, Construction BIM and As-built are not separate assets: the overview uses the same four photos (`service-01` to `service-04`), and the sub-pages wait for their designs.

Source check (this pass): the Framer hero asset `RAm9rd5H3FJ1vyG86wAgNenrU.avif` is 1170 x 780 at its original URL. Requests for larger widths return the same 1170 x 780 file, so no higher-resolution original is available. The served `services/overview/hero.webp` is that original, re-encoded, not upscaled. The reference's 1440 px box is therefore an upscale on its side.

## About

Built from the About reference (`/version-2/about`). Team cards use the photos from the reference; LinkedIn icons are omitted (no approved URLs). The office photo is scroll-linked; the Life gallery is a time-based marquee.

| Local path | Original URL | Format | Original size | Served size | Usage | Original vs served |
| --- | --- | --- | --- | --- | --- | --- |
| `assets/about/timeline/beginning.webp` | `https://framerusercontent.com/images/j5WFs5ha8fhOmFMWmU6kMDxGA.png` | Original PNG. Served: WebP | 228 x 172 | 228 x 172 (4 KB) | Journey timeline card photo, shown 288 x 148 (contain) | Format conversion only (WebP) |
| `assets/about/timeline/going-global.webp` | `https://framerusercontent.com/images/b0dHTdycMMFj40oMFDh7RqOSX9c.png` | Original PNG. Served: WebP | 237 x 174 | 237 x 174 (1 KB) | Journey timeline card photo, shown 288 x 148 (contain) | Format conversion only (WebP) |
| `assets/about/timeline/technology-partnerships.webp` | `https://framerusercontent.com/images/0Mtf9smyc1qFyVnjkjULbKOJIc.png` | Original PNG. Served: WebP | 217 x 162 | 217 x 162 (2 KB) | Journey timeline card photo, shown 288 x 148 (contain) | Format conversion only (WebP) |
| `assets/about/timeline/expanding-expertise.webp` | `https://framerusercontent.com/images/P7JVYgN0xus7ErIOCDjgFEy5BM.png` | Original PNG. Served: WebP | 233 x 177 | 233 x 177 (3 KB) | Journey timeline card photo, shown 288 x 148 (contain) | Format conversion only (WebP) |
| `assets/about/timeline/building-together.webp` | `https://framerusercontent.com/images/tE3KVC2ZxsNQ5siYIC64yiyiS7A.png` | Original PNG. Served: WebP | 200 x 185 | 200 x 185 (3 KB) | Journey timeline card photo, shown 288 x 148 (contain) | Format conversion only (WebP) |
| `assets/about/timeline/advancing-into-bim.webp` | `https://framerusercontent.com/images/yYCDoDnxj8FyNOi6orlDXoNYo.png` | Original PNG. Served: WebP | 189 x 189 | 189 x 189 (3 KB) | Journey timeline card photo, shown 288 x 148 (contain) | Format conversion only (WebP) |
| `assets/about/hero.webp` | `https://framerusercontent.com/images/GxUBNJkkWT2DMGz1eZV2SSDpgyg.png` | Original PNG. Served: WebP | 1217 x 1293 | 1217 x 1293 (150 KB) | About hero photo, centre crop to the hero band | Cropped to the shown ratio, then WebP |
| `assets/about/office-preview.webp` | `https://framerusercontent.com/images/lWk3bVznAqH3ya1xjjUBLqmsvy0.jpg` | Original JPG. Served: WebP | 2752 x 1536 | 2048 x 1143 (100 KB) | Scroll-linked office photo (clip path reveals it full width) | Format conversion only (WebP) |
| `assets/about/timeline/arrow-prev.webp` | `https://framerusercontent.com/images/T7nkum6rutonT9h4PSYn9zyaM.png` | Original PNG. Served: WebP | 512 x 512 | 80 x 80 (0 KB) | Journey timeline previous arrow, 40 x 40 shown | Format conversion only (WebP) |
| `assets/about/timeline/arrow-next.webp` | `https://framerusercontent.com/images/t63Rz4X73yFstUE9rtzwYgbIZw.png` | Original PNG. Served: WebP | 512 x 512 | 80 x 80 (0 KB) | Journey timeline next arrow, 40 x 40 shown | Format conversion only (WebP) |
| `assets/about/team/bhanu-g.webp` | `https://framerusercontent.com/images/emYKT9QZ1Pg1N6ARLOEvSaBPk.jpg` | Original JPG. Served: WebP | 363 x 454 | 363 x 454 (17 KB) | Leadership card photo, shown 324 x 397 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/srinivasa-m.webp` | `https://framerusercontent.com/images/DmPSwVk47UJi7uvNrfnwnkYwk0.jpg` | Original JPG. Served: WebP | 364 x 454 | 364 x 454 (6 KB) | Leadership card photo, shown 324 x 397 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/venkata-s.webp` | `https://framerusercontent.com/images/HyEPobpciiB1IqBXCKbCUOehMR4.webp` | Original WEBP. Served: WebP | 381 x 381 | 381 x 381 (11 KB) | Leadership card photo, shown 324 x 397 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/sudheer-d.webp` | `https://framerusercontent.com/images/OUcRBSFs08rhSRyZMSiN1FkkHJo.webp` | Original WEBP. Served: WebP | 381 x 381 | 381 x 381 (8 KB) | Leadership card photo, shown 324 x 397 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/ajay-a.webp` | `https://framerusercontent.com/images/MP5Mtld8rCbboYxg2TK7wkqbY.webp` | Original WEBP. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/shafi-sk.webp` | `https://framerusercontent.com/images/sJrd1d7DXJImdkk0DOfYIyc2njQ.webp` | Original WEBP. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/ravikumar-v.webp` | `https://framerusercontent.com/images/FRlkZEas9r8YWf3meDVvUuhlxM.webp` | Original WEBP. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/sai-jagadish-u.webp` | `https://framerusercontent.com/images/apJWov4JKC8srif7TxyIydzN6o.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/sai-teja-k.webp` | `https://framerusercontent.com/images/2u1oe1U5OxJRG8EfpBpWLAAzKg8.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/abishek-a.webp` | `https://framerusercontent.com/images/A3B65IsgrjusnOBbAhpU4OeAtI.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (5 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/jaya-g.webp` | `https://framerusercontent.com/images/RHvYIx5dElUpJLMrYHri7kuiwbs.webp` | Original WEBP. Served: WebP | 401 x 401 | 216 x 216 (5 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/raja-sekhar-k.webp` | `https://framerusercontent.com/images/UEsryOgGBt6eWS5Wr9xo6A48.webp` | Original WEBP. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/satish-k.webp` | `https://framerusercontent.com/images/ed5nKWI7KPh5t4vSfDX8p1uOE.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/shailesh-naidu-d.webp` | `https://framerusercontent.com/images/FmArb1yo4UtiseXpKHxwDl5Fup0.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/vineeth-s.webp` | `https://framerusercontent.com/images/pSQcGBAVLIa69cmMnplkch42a4.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/leelavathi-m.webp` | `https://framerusercontent.com/images/QH2qCXUQ5xi6NkCDWnz3kEgMCE.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (7 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/navaneetha-n.webp` | `https://framerusercontent.com/images/RMeQgSb1Tju92vYCGNvTI2Euj0w.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (5 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/ashwin-preetham-a.webp` | `https://framerusercontent.com/images/AM2EAarM5wX3QwM1bRTMXYPYg.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/indraja-s.webp` | `https://framerusercontent.com/images/1sa0icwAmFfsITcrehh2QAWqvVY.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/sreekanth-p.webp` | `https://framerusercontent.com/images/Jm10NaX6K3nKNCqiAJF5JLRuRp8.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (5 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/radhika-g.webp` | `https://framerusercontent.com/images/HXDvEPySzYvkojO8ILpiCm29I.webp` | Original WEBP. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/ravindra-k.webp` | `https://framerusercontent.com/images/sj8i09gJ5efBUdSOerHu504JZ8.webp` | Original WEBP. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/jyothi-c.webp` | `https://framerusercontent.com/images/7o96Z2PVpLf6pIIgEDBUzq4.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (6 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/naresh-m.webp` | `https://framerusercontent.com/images/kEWKxAgDzxd0sFfYhJqIyfdUqF4.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/vijay-s.webp` | `https://framerusercontent.com/images/HIbnVZBIfjeXb8GCw0l2bMyRXw.webp` | Original WEBP. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/shambaditya-d.webp` | `https://framerusercontent.com/images/eJZdFVwUHSKewnMPoVkoah40zkY.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/team/divya-a.webp` | `https://framerusercontent.com/images/lyrT3kvSaTz8ag1InCoNoVwl2c.jpg` | Original JPG. Served: WebP | 381 x 381 | 216 x 216 (4 KB) | Team card photo, shown 88 x 108 (cover) | Cropped to the shown ratio, then WebP |
| `assets/about/life/01.webp` | `https://framerusercontent.com/images/ideHiZGpXSXtmTEuWbydKRNqo0.webp` | Original WEBP. Served: WebP | 1920 x 1080 | 902 x 507 (60 KB) | Life at bimgrafX gallery photo, shown 451 x 315 in a marquee | Format conversion only (WebP) |
| `assets/about/life/02.webp` | `https://framerusercontent.com/images/tlFBIwqYY5UEYjgEYYfptHXcHM.webp` | Original WEBP. Served: WebP | 1920 x 1080 | 902 x 507 (70 KB) | Life at bimgrafX gallery photo, shown 451 x 315 in a marquee | Format conversion only (WebP) |
| `assets/about/life/03.webp` | `https://framerusercontent.com/images/VwE4iBpuT8K2qACoO43HXIH3T8.webp` | Original WEBP. Served: WebP | 1920 x 1080 | 902 x 507 (94 KB) | Life at bimgrafX gallery photo, shown 451 x 315 in a marquee | Format conversion only (WebP) |
| `assets/about/life/04.webp` | `https://framerusercontent.com/images/AjlaAXYMl4uPgGsjQweDwoePd0.webp` | Original WEBP. Served: WebP | 1920 x 1080 | 902 x 507 (65 KB) | Life at bimgrafX gallery photo, shown 451 x 315 in a marquee | Format conversion only (WebP) |
| `assets/about/life/05.webp` | `https://framerusercontent.com/images/8jarWp0CHT2NHP6kErnylcK2Po.webp` | Original WEBP. Served: WebP | 1920 x 1080 | 902 x 507 (41 KB) | Life at bimgrafX gallery photo, shown 451 x 315 in a marquee | Format conversion only (WebP) |
| `assets/about/life/06.webp` | `https://framerusercontent.com/images/flnLq04O758oIKHO5Og3RKwbQ.webp` | Original WEBP. Served: WebP | 1920 x 1080 | 902 x 507 (60 KB) | Life at bimgrafX gallery photo, shown 451 x 315 in a marquee | Format conversion only (WebP) |
| `assets/about/life/07.webp` | `https://framerusercontent.com/images/yQp0hVPNKVeDLQd1fCYT4NYw.webp` | Original WEBP. Served: WebP | 1920 x 1080 | 902 x 507 (61 KB) | Life at bimgrafX gallery photo, shown 451 x 315 in a marquee | Format conversion only (WebP) |
| `assets/about/life/08.webp` | `https://framerusercontent.com/images/imxzLtgF7n9uMJyzTuu69nkZQ0.webp` | Original WEBP. Served: WebP | 1920 x 1080 | 902 x 507 (69 KB) | Life at bimgrafX gallery photo, shown 451 x 315 in a marquee | Format conversion only (WebP) |
| `assets/about/life/09.webp` | `https://framerusercontent.com/images/FU6zKthqXQW0xixsqQLFo8e9Blk.webp` | Original WEBP. Served: WebP | 1920 x 1080 | 902 x 507 (40 KB) | Life at bimgrafX gallery photo, shown 451 x 315 in a marquee | Format conversion only (WebP) |
| `assets/about/life/10.webp` | `https://framerusercontent.com/images/dXYPMe6G1vWAfe1xfsSJdZoIs.webp` | Original WEBP. Served: WebP | 1920 x 1080 | 902 x 507 (49 KB) | Life at bimgrafX gallery photo, shown 451 x 315 in a marquee | Format conversion only (WebP) |
| `assets/about/life/11.webp` | `https://framerusercontent.com/images/OoDoMTQD5Srdr7phXb0lYJeGaLw.webp` | Original WEBP. Served: WebP | 1920 x 1080 | 902 x 507 (50 KB) | Life at bimgrafX gallery photo, shown 451 x 315 in a marquee | Format conversion only (WebP) |

## Project Delivery

Built from the Project Delivery reference (`/version-2/project-delivery`). The engagement icons are the four reference SVGs from the page sprite, stored as standalone files in `assets/icons/framer/` (`engage-virtual-studio.svg`, `engage-lump-sum.svg`, `engage-staff-augmentation.svg`, `engage-business-centre.svg`); they take the `currentColor` value.

| Local path | Original URL | Format | Original size | Served size | Usage | Original vs served |
| --- | --- | --- | --- | --- | --- | --- |
| `assets/project-delivery/hero.webp` | `https://framerusercontent.com/images/1My8MezRMX1yw58umnL5naXPo.avif` | Original AVIF. Served: WebP | 1170 x 780 | 1170 x 780 (197 KB) | Project Delivery hero photo, centre crop to the hero band | Cropped to the shown ratio, then WebP |
| `assets/project-delivery/project-management.webp` | `https://framerusercontent.com/images/lpSUD7tC5uDKqKMDt7zDAwJEtNs.jpg` | Original JPG. Served: WebP | 3072 x 3840 | 1360 x 724 (92 KB) | Delivery row photo, shown 680 px wide, centre crop | Cropped to the shown ratio, then WebP |
| `assets/project-delivery/benefits.webp` | `https://framerusercontent.com/images/KGZJee2YRsmQLsqP7VnVX1EVsQ.jpg` | Original JPG. Served: WebP | 3072 x 3840 | 1360 x 788 (93 KB) | Delivery row photo, shown 680 px wide, centre crop | Cropped to the shown ratio, then WebP |
| `assets/project-delivery/quality-management.webp` | `https://framerusercontent.com/images/Wq0wQuF8ANscF6dQOhYe6ZVBUE.jpg` | Original JPG. Served: WebP | 3072 x 3840 | 1360 x 788 (80 KB) | Delivery row photo, shown 680 px wide, centre crop | Cropped to the shown ratio, then WebP |
| `assets/project-delivery/collaboration.webp` | `https://framerusercontent.com/images/pv9XLpwK66xyJTVZTWfsPqzKEI.jpg` | Original JPG. Served: WebP | 3072 x 3840 | 1360 x 788 (112 KB) | Delivery row photo, shown 680 px wide, centre crop | Cropped to the shown ratio, then WebP |
| `assets/project-delivery/global-delivery.webp` | `https://framerusercontent.com/images/LYkyL8AagRuvc9Mqs7YffHRGSE0.jpg` | Original JPG. Served: WebP | 3072 x 3840 | 1360 x 788 (138 KB) | Delivery row photo, shown 680 px wide, centre crop | Cropped to the shown ratio, then WebP |
| `assets/project-delivery/bim-management.webp` | `https://framerusercontent.com/images/4silUnZhC9R93dtaAGFi8bqvn7Q.png` | Original PNG. Served: WebP | 1122 x 1402 | 1122 x 650 (57 KB) | Delivery row photo, shown 680 px wide, centre crop | Cropped to the shown ratio, then WebP |
| `assets/project-delivery/engage-photo.webp` | `https://framerusercontent.com/images/I5DdxNR1hLU5HFE1NAecy0YZE.webp` | Original WebP bytes (2000 x 1600). Served: WebP q80 | 2000 x 1600 | 2000 x 1600 (90 KB) | Centre photo of the engage grid, shown 370 x 556 with object-fit cover | Not upscaled. Re-encoded to WebP q80 |

---
## Homepage

Files under `frontend/public/assets/home/`, taken from the approved reference homepage and served from this site.

- `about/stat-clients.webp`, `stat-projects.webp`, `stat-professionals.webp`, `stat-countries.webp`: the four About statistic tiles. Each tile is 340 px wide on desktop, 460 px at 1920, and a full-width 150 px row below 1200px.
- `careers/careers.webp`: the Careers photograph. It covers the section at 1200px and up. Below 1200px it is a centred column, 428 px wide, with the green panel on top.
- `process/icon-01-discover.svg` to `icon-04-deliver.svg`: the four Process isometric icons, shown at 256 x 144. These are SVG files, so they are not converted.
- `hero/hero-aerial.webp`: the hero photograph (see Home (hero) above).
- `events/exhibition.webp`: the homepage event photograph, from the reference (1290 x 860). It is the `homeEvent` image, shown with the static event.
- `featured/mosque-dubai.webp`: the Mosque - Dubai image for the featured reveal (1672 x 941), from the reference. Static content (`homeShowcase`).

Not from this folder: the Featured carousel cards come from the portfolio CMS. In the test database their covers are synthetic fixtures (`e2e/fixtures/e2e-sample.png`). The Featured reveal photograph is `featured/mosque-dubai.webp`, listed above. The Services photographs are the static files under `assets/services/overview/`, listed in the Services overview section.

## Not downloaded

| Reference asset | Why not |
| --- | --- |
| Hero slideshow arrows (`T7nkum6rutonT9h4PSYn9zyaM.png`, `t63Rz4X73yFstUE9rtzwYgbIZw.png`) | Belong to a slideshow, which is not built. |
| Isometric illustrations (`U39eTnrtv8eMKFUJjst9zB6w3w.svg` and three others) | Content-section graphics for a later phase. |
| Project and portfolio photos | Project listing content, not yet built. |
| LinkedIn outline icons on the About team cards | No approved LinkedIn URLs, so the icons are omitted until the team provides them. |
| Placeholder label "Lorem Ipsum" on Project Delivery | Reference placeholder text, not approved content. |
| Third-party template image (`D0uk8CRsCAniS90pPro8OxFBM.jpeg`, "Kestrel Tech Campus") | Not BimgrafX content. |

## Still missing or unverified

- X and LinkedIn glyphs (no reference glyph).
- A reference SVG for the header logo. Only the PNG exists.
- Hover states for the CTA and back-to-top: measured, no change on the reference (background, label colour, arrow transform, running animations). Treated as static.
- Reference footer brand-logo motion. Not verified, so the strip is static.
- About hover images: none found. Timeline and team cards were hovered on the reference and no image changed (only horizontal drift). The Project Delivery photo `I5DdxNR1` was earlier taken for a hidden hover image, but it is a visible centre photo and is now served as `engage-photo.webp`.
- Inter Display (variable, optical size axis) is loaded only on `/about`, for the timeline. Layout shift from that load was checked by measurement only, not by CLS.

## About page (round 9)

- Life gallery: 11 WebP photos in `/assets/about/life/01.webp` to `11.webp`, shown at 451 by 315 with cover crop. The reference uses the same box size and speed. No new files were added this round.
- Leader portraits: four files in `/assets/about/team/` (`bhanu-g.webp` 363 by 454, `srinivasa-m.webp` 364 by 454, `venkata-s.webp` and `sudheer-d.webp` 381 by 381). The reference's original Framer files are the same sizes (checked without the resize parameters), so no larger source exists to download. The portraits are shown at 324 px (1440) and up to 968 px wide at 1024 (about 2.7 times their native width, so they soften). **Needed from the client**: higher-resolution originals of the four leader portraits, and of the technical and operational photos (216 by 216 locally).
- Technical and operational photos: 216 by 216 WebP files, shown at 88 px. No change needed at that size.
- Hero photo: `/assets/about/hero.webp`, shown with a 36% black shade and 20% white content-lane lines (About only).
- LinkedIn links: still not supplied for any team member. Icons are shown, but they are not links, so no URLs were invented.
- Reference-only items not copied: the "Made in Framer" badge (excluded by the brief).


## Services ecosystem icons (round 10)

- Four card icons, extracted from the reference's Framer symbol sprite as SVG: `public/assets/services/overview/icon-bim-grafx.svg`, `icon-design.svg`, `icon-academy.svg`, `icon-automation.svg`. Each is 32 by 32 on a 24-unit viewBox, stroke `rgb(76,68,63)`, stroke width 1.5. Shown in a 48 px box with `rgb(240,235,230)` fill.
- Each SVG has one `xmlns` attribute on its root (a duplicate caused broken images earlier). Checked with `xmllint` and served as `image/svg+xml`.
- Brand logos in the ecosystem reveal (`bimgrafx-logo-footer.png`, `samyog-logo.png`, `aec-sastra-logo.webp`, `inovaech-logo.webp`) are the existing local brand files. They are not links on the reference, so no destinations are recorded.

## About team hero (leader biography page)

- `frontend/public/assets/about/team/team-hero.jpg`: reference inner team page hero, downloaded from the Framer asset URL the reference serves, at width 2048 (2048 x 1326). Used on `/team/[slug]`.
