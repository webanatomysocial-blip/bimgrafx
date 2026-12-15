import type { Service } from "./types";

// Source: reference "Services" section ("What We Do"). Four cards, in order.
// Slugs match the CMS services seed (database/seed.sql). Do not add services or invent slugs here.
// The CMS name for the fourth service stays "As-built"; the public display title is "As-built Modelling".
export const services: readonly Service[] = [
  {
    id: "cad",
    number: "01",
    slug: "cad",
    title: "CAD",
    summary:
      "Transforming design intent into precise technical drawings, we deliver detailed CAD documentation that supports architectural, engineering, and construction workflows with accuracy and consistency.",
    capabilities: [
      "2D drafting & detailing",
      "Architectural & engineering drawings",
      "PDF and sketch to CAD conversion",
      "Construction documentation",
      "CAD standardization & drawing management",
    ],
  },
  {
    id: "design-bim",
    number: "02",
    slug: "design-bim",
    title: "Design BIM",
    summary:
      "Bringing design and information together, we develop intelligent, multidisciplinary BIM models that enhance collaboration, improve design accuracy, and support informed decisions from the earliest project stages.",
    capabilities: [
      "Architectural BIM modelling",
      "Structural BIM modelling",
      "MEPF BIM modelling",
      "Multidisciplinary design coordination",
      "Model-based design documentation",
    ],
  },
  {
    id: "construction-bim",
    number: "03",
    slug: "construction-bim",
    title: "Construction BIM",
    summary:
      "Bridging the gap between design and execution, we develop coordinated, construction-ready models that help resolve conflicts, improve constructability, and streamline on-site delivery.",
    capabilities: [
      "Construction-level BIM modelling",
      "Clash detection & resolution",
      "Constructability analysis",
      "Shop drawings & detailing",
      "Multidisciplinary construction coordination",
    ],
  },
  {
    id: "as-built",
    number: "04",
    slug: "as-built",
    title: "As-built Modelling",
    summary:
      "Capturing buildings as they exist, we transform real-world conditions into accurate digital models that support renovation, refurbishment, asset management, and future development.",
    capabilities: [
      "Scan to BIM modelling",
      "Point cloud to BIM conversion",
      "Existing condition documentation",
      "As-built drawings & models",
      "Model verification & updates",
    ],
    note: "Approved public display name: 'As-built Modelling'. The CMS name and slug remain 'As-built' / 'as-built'.",
  },
];
