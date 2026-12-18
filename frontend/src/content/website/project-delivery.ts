// Source: reference "Project Delivery" page (https://bimgrafxv2.framer.website/project-delivery), measured at 1440px.
// The reference's "Lorem Ipsum" label above "How to engage us" is placeholder text and is not carried over.

export const projectDeliveryHero = {
  title: "Project Delivery",
  intro:
    "Delivering coordinated, efficient, and quality-driven project outcomes through integrated BIM workflows, strategic planning, and global collaboration.",
  ctaLabel: "Our Work",
  ctaHref: "/projects",
  image: "/assets/project-delivery/hero.webp",
  // Fitted to the 680px copy width on the reference: 104px at -0.07em (measured from its text rectangle).
  titleFit: { fontSize: "104px", letterSpacing: "-0.07em", lineHeight: "125px", offsetTop: "10px" },
  // Below 1200px the reference heading moves at the same bands as Services (-20 at 320 to 429, +21 at 430 to 599, +32 at 600 to 768,
  // +23 at 769 to 1199) and its intro sits 12px under the heading (shared default 24px).
  insetTop: { phone: "-20px", small: "21px", tablet: "32px", laptop: "23px" },
  introGap: "12px",
  // Reference CTA total is 25vw - 20px (340 at 1440, 317 at 1348). The shared button adds 56px to the label cell.
  ctaCellWidth: "calc(25vw - 76px)",
};

export type DeliveryRowContent = {
  title: string;
  body: string;
  list?: readonly string[];
  tags?: readonly string[];
  image: string;
  imageHeight: number;
  side: "image-left" | "image-right";
};

export const deliveryRows: readonly DeliveryRowContent[] = [
  {
    title: "Project Management",
    body:
      "At bimgrafX, we leverage advanced technology to optimize project planning and deliver added value to your outcomes. As a leading BIM solution provider, we thoroughly assess your project's requirements, timeline, and complexity to establish a structured framework for your project teams. Our approach includes:",
    list: [
      "Developing a comprehensive resource plan",
      "Enabling seamless BIM workflows across all project teams",
      "Creating a technical action plan to drive BIM technology adoption",
      "Managing the risks associated with BIM technology integration",
      "Monitoring overall progress and tracking project results",
    ],
    image: "/assets/project-delivery/project-management.webp",
    imageHeight: 362,
    side: "image-left",
  },
  {
    title: "Benefits",
    body: "Our BIM-driven approach improves decision-making, strengthens budget control, and helps reduce costs and delays throughout the project lifecycle.",
    tags: ["Cost Efficiency", "Decision Support", "Project Transparency"],
    image: "/assets/project-delivery/benefits.webp",
    imageHeight: 362,
    side: "image-right",
  },
  {
    title: "Quality Management",
    body: "We maintain accuracy and consistency through standardized procedures, centralized data management, and continuous quality checks at every milestone.",
    tags: ["Quality Assurance", "Model Validation", "Clash Detection"],
    image: "/assets/project-delivery/quality-management.webp",
    imageHeight: 362,
    side: "image-left",
  },
  {
    title: "Collaboration",
    body: "We bring multidisciplinary teams together through integrated BIM workflows, MEP coordination, and collaborative reviews to minimize clashes and rework.",
    tags: ["MEP Coordination", "Clash Resolution", "Team Integration"],
    image: "/assets/project-delivery/collaboration.webp",
    imageHeight: 362,
    side: "image-right",
  },
  {
    title: "Global Delivery",
    body: "We connect international project teams through digital design reviews, coordinated BIM models, and structured delivery aligned with project requirements.",
    tags: ["Global Coordination", "Virtual Reality", "Digital Delivery"],
    image: "/assets/project-delivery/global-delivery.webp",
    imageHeight: 362,
    side: "image-left",
  },
  {
    title: "BIM Management",
    body: "We deliver tailored BIM consulting and technology integration to simplify digital transformation and improve efficiency across the entire project lifecycle.",
    tags: ["BIM Consulting", "Digital Transformation", "Workflow Optimization"],
    image: "/assets/project-delivery/bim-management.webp",
    imageHeight: 362,
    side: "image-right",
  },
];

export const engageSection = {
  title: "How to engage us",
  intro:
    "We offer flexible BIM engagement options, including dedicated team support, short-term staff deployment, fixed-price services, and fully-equipped studio environments, all tailored to your project needs.",
  ctaLabel: "Get in Touch",
  ctaHref: "/contact",
  // Grid order: top-left, top-right, bottom-left, bottom-right. The side sets the direction the card slides in from.
  options: [
    { title: "Virtual Studio", body: "Our dedicated BIM team works exclusively on your BIM requirements, with a monthly charge.", icon: "/assets/icons/framer/engage-virtual-studio.svg", side: "left" as const },
    { title: "Lump-sum", body: "We undertake your project based on the defined scope of BIM requirements.", icon: "/assets/icons/framer/engage-lump-sum.svg", side: "right" as const },
    { title: "Staff Augmentation", body: "We provide short-term deployment of our experts at your location.", icon: "/assets/icons/framer/engage-staff-augmentation.svg", side: "left" as const },
    { title: "Business Centre", body: "An exclusive BIM studio setup for your company", icon: "/assets/icons/framer/engage-business-centre.svg", side: "right" as const },
  ],
};
