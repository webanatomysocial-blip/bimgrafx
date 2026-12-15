// Copy from the reference hero (sentence case as in the reference DOM). The "80+" stat is left out:
// the client count is still provisional (80+ vs 25+). The CTA target /contact is an assumption, see docs/REFERENCE-GLOBAL-COMPONENTS.md.
export const heroCopy = {
  description: "Delivering BIM, digital engineering, and visualization solutions across the entire building lifecycle.",
  ctaLabel: "Start a Project",
  ctaHref: "/contact",
} as const;

// Ticker logos in the reference loop order. box = rendered size in the reference at 1425 x 900 (measured);
// fit = object-fit used there. Source files are the full-resolution originals in public/assets/clients.
// The reference ticker moves at 20px/s to the left; the loop length is in Hero.module.css.
export const heroClients = [
  { name: "WME", src: "/assets/clients/wme.png", width: 2172, height: 724, box: { width: 79, height: 43 }, fit: "contain" },
  { name: "TATA", src: "/assets/clients/tata.png", width: 1536, height: 1024, box: { width: 76, height: 38 }, fit: "cover" },
  { name: "Woods Bagot", src: "/assets/clients/woods-bagot.png", width: 2172, height: 724, box: { width: 105, height: 49 }, fit: "contain" },
  { name: "DLR Group", src: "/assets/clients/dlr-group.png", width: 2172, height: 724, box: { width: 124, height: 43 }, fit: "contain" },
  { name: "Al Arabia Electro Mechanical", src: "/assets/clients/al-arabia.png", width: 1774, height: 887, box: { width: 86, height: 48 }, fit: "contain" },
  { name: "Egis Group", src: "/assets/clients/egis-group.png", width: 1536, height: 1024, box: { width: 76, height: 40 }, fit: "cover" },
] as const;
