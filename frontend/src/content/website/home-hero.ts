// Copy from the reference hero (sentence case as in the reference DOM). The "80+" stat is left out:
// the client count is still provisional (80+ vs 25+). The CTA target /contact is an assumption, see docs/REFERENCE-GLOBAL-COMPONENTS.md.
export const heroCopy = {
  description: "Delivering BIM, digital engineering, and visualization solutions across the entire building lifecycle.",
  ctaLabel: "Start a Project",
  ctaHref: "/contact",
} as const;

// Client logos from the hero strip. Order as in the reference ticker. The reference ticker loops; this build shows a static row.
export const heroClients = [
  { name: "WME", src: "/assets/clients/wme.png", width: 2172, height: 724 },
  { name: "Woods Bagot", src: "/assets/clients/woods-bagot.png", width: 2172, height: 724 },
  { name: "DLR Group", src: "/assets/clients/dlr-group.png", width: 2172, height: 724 },
  { name: "TATA", src: "/assets/clients/tata.png", width: 1536, height: 1024 },
  { name: "Al Arabia Electro Mechanical", src: "/assets/clients/al-arabia.png", width: 1774, height: 887 },
  { name: "Egis Group", src: "/assets/clients/egis-group.png", width: 1536, height: 1024 },
] as const;
