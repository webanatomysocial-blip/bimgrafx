// Services overview copy, from the approved reference "What We Do" section. The first four services are the CMS services
// (see services.ts): their slugs stay as they are. Read More links stay text until the service pages are built and approved.
import { services } from "./services";

// The reference fits the title to the 672px box: 215.8px natural, scaled by about 0.847 (measured ink width 665px against 785px).
export const servicesHero = {
  title: "Services",
  intro: "A comprehensive range of BIM and digital engineering services designed to enhance precision, collaboration, and project efficiency.",
  ctaLabel: "Our Work",
  ctaHref: "/projects",
  image: "/assets/services/overview/hero.webp",
  // Scales with the viewport like the reference: 185px at 1440 (glyphs 660 x 140), tracking and line box in em.
  titleFit: { fontSize: "12.85vw", letterSpacing: "-0.0692em", lineHeight: "0.892em", offsetTop: "-0.07vw" },
  introWidth: "520px",
  // Below 1200px the reference moves the text block down at three width bands (measured 430-500px: 15px, 600-768px: 26px,
  // 820-1199px: 17px); 320-390px is 4px and stays as it is.
  insetTop: { small: "15px", tablet: "26px", laptop: "17px" },
  // Reference CTA total is 25vw - 20px (280 at 1200, 300 at 1280, 340 at 1440, 460 at 1920); the arrow cell and gap take 56px.
  ctaCellWidth: "calc(25vw - 76px)",
};

// Hover shows the brand logo on a white panel (logos are not links on the reference: no destinations to connect).
export const ecosystem = {
  label: "Our Ecosystem",
  title: ["Four Pillars.", "One Vision."],
  pillars: [
    {
      number: "01",
      title: "BIM & GrafX",
      summary: "Delivering intelligent BIM and visualization solutions for better project outcomes.",
      image: "/assets/services/overview/pillar-bim-grafx.webp",
      icon: "/assets/services/overview/icon-bim-grafx.svg",
      logo: { src: "/assets/brand/bimgrafx-logo-footer.png", alt: "BimgrafX" },
    },
    {
      number: "02",
      title: "Design",
      summary: "Creating innovative design solutions through technical expertise and trusted partnerships.",
      image: "/assets/services/overview/pillar-design.webp",
      icon: "/assets/services/overview/icon-design.svg",
      logo: { src: "/assets/brand/samyog-logo.png", alt: "Samyog Design Studio" },
    },
    {
      number: "03",
      title: "Academy",
      summary: "Empowering AEC professionals with specialized training and industry relevant skills.",
      image: "/assets/services/overview/pillar-academy.webp",
      icon: "/assets/services/overview/icon-academy.svg",
      logo: { src: "/assets/brand/aec-sastra-logo.webp", alt: "AEC Śāstra" },
    },
    {
      number: "04",
      title: "Automation",
      summary: "Transforming complex workflows through intelligent technology, automation, and digital innovation.",
      image: "/assets/services/overview/pillar-automation.webp",
      icon: "/assets/services/overview/icon-automation.svg",
      logo: { src: "/assets/brand/inovaech-logo.webp", alt: "inovaech" },
    },
  ],
};

export const whatWeDo = {
  label: "Services",
  title: "What We Do",
  intro: "From design to construction and beyond, BimgrafX delivers integrated BIM, digital engineering, and technology-driven solutions across the entire building lifecycle.",
  aside: "BimgrafX Architecture®",
  readMore: "Read More",
};

export interface ServiceOverviewItem {
  number: string;
  title: string;
  summary: string;
  capabilities: readonly string[];
  image: string;
  /** Set only for CMS services that have a page. Null keeps "Read More" as text. */
  href: string | null;
}

const cmsImages = [
  "/assets/services/overview/service-01-cad.webp",
  "/assets/services/overview/service-02-design-bim.webp",
  "/assets/services/overview/service-03-construction-bim.webp",
  "/assets/services/overview/service-04-as-built.webp",
];

// The four CMS services take their copy from services.ts. The other six are the reference's own services.
export const serviceOverviewItems: readonly ServiceOverviewItem[] = [
  ...services.map((service, index) => ({
    number: service.number,
    title: service.title,
    summary: service.summary,
    capabilities: service.capabilities,
    image: cmsImages[index],
    href: null,
  })),
  {
    number: "05",
    title: "FM Integration",
    summary: "Connecting building information with facility operations, we create structured digital assets that support efficient maintenance, informed decision-making, and long-term building performance.",
    capabilities: ["BIM for facility management", "Asset information modelling", "COBie data integration", "Facility management system integration", "Digital asset documentation"],
    image: "/assets/services/overview/service-05-fm-integration.webp",
    href: null,
  },
  {
    number: "06",
    title: "4D BIM (Planning)",
    summary: "Adding the dimension of time to digital models, we connect construction schedules with building information to visualize project sequences, optimize planning, and improve execution.",
    capabilities: ["BIM-based construction scheduling", "Construction sequence simulation", "Phasing & site logistics planning", "Schedule visualization", "Construction progress monitoring"],
    image: "/assets/services/overview/service-06-4d-bim.webp",
    href: null,
  },
  {
    number: "07",
    title: "5D BIM (BOQs)",
    summary: "Connecting model geometry with quantity and cost information, we enable accurate estimations, transparent budgeting, and better financial control throughout the project lifecycle.",
    capabilities: ["Model-based quantity takeoffs", "Bill of Quantities (BOQ)", "Cost estimation & analysis", "Material quantity extraction", "Design change impact assessment"],
    image: "/assets/services/overview/service-07-5d-bim.webp",
    href: null,
  },
  {
    number: "08",
    title: "Parametric Design",
    summary: "Combining computational logic with design intelligence, we develop adaptable, data-driven solutions that simplify complex geometries and unlock new possibilities in architectural and engineering design.",
    capabilities: ["Computational design", "Complex geometry modelling", "Rule-based design development", "Generative design exploration", "Parametric model optimization"],
    image: "/assets/services/overview/service-08-parametric-design.webp",
    href: null,
  },
  {
    number: "09",
    title: "Automation",
    summary: "Making complex workflows simpler, we develop intelligent automation solutions that reduce repetitive tasks, improve consistency, and enable teams to focus on higher-value design and engineering decisions.",
    capabilities: ["BIM workflow automation", "Custom scripts & tool development", "Automated modelling & documentation", "Data extraction & processing", "Model quality checks & validation"],
    image: "/assets/services/overview/service-09-automation.webp",
    href: null,
  },
  {
    number: "10",
    title: "Visualization",
    summary: "Making unbuilt spaces tangible, we transform architectural and engineering information into compelling visual experiences that communicate design intent with clarity, realism, and impact.",
    capabilities: ["Photorealistic 3D rendering", "Architectural interior & exterior visualization", "Architectural walkthroughs", "3D animation & flythroughs", "Immersive design presentations"],
    image: "/assets/services/overview/service-10-visualization.webp",
    href: null,
  },
];

export const industriesCopy = {
  label: "Our Edge",
  title: "Beyond Boundaries. Across Industries.",
  items: [
    { title: "Residential", image: "/assets/services/overview/industry-residential.webp" },
    { title: "Retail", image: "/assets/services/overview/industry-retail.webp" },
    { title: "Aviation", image: "/assets/services/overview/industry-aviation.webp" },
    { title: "Commercial", image: "/assets/services/overview/industry-commercial.webp" },
    { title: "Industrial", image: "/assets/services/overview/industry-industrial.webp" },
    { title: "Healthcare", image: "/assets/services/overview/industry-healthcare.webp" },
    { title: "Hospitality", image: "/assets/services/overview/industry-hospitality.webp" },
    { title: "Education", image: "/assets/services/overview/industry-education.webp" },
    { title: "Mixed Use", image: "/assets/services/overview/industry-mixed-use.webp" },
    { title: "Religious Institutions", image: "/assets/services/overview/industry-religious.webp" },
  ],
};
