import type { Faq } from "./types";

// Source: reference "FAQ" section. Eight questions, in the reference's order.
export const faqIntro =
  "Answers to the questions we hear most from clients before starting a project. Don't see yours? Get in touch";

export const faqs: readonly Faq[] = [
  {
    id: "services",
    order: 1,
    question: "What services does bimgrafX offer?",
    answer:
      "We offer CAD, Design BIM, Construction BIM, As-built Modelling, FM Integration, 4D and 5D BIM, Parametric Design, Automation, and Visualization services.",
  },
  {
    id: "industries",
    order: 2,
    question: "What industries do you work with?",
    answer:
      "We support architectural, engineering, and construction projects across residential, commercial, industrial, hospitality, and infrastructure sectors.",
  },
  {
    id: "stage",
    order: 3,
    question: "At what stage of a project can you get involved?",
    answer:
      "From conceptual design and planning to construction, handover, and facility management, we support the entire building lifecycle.",
  },
  {
    id: "delivery",
    order: 4,
    question: "How does BIM improve project delivery?",
    answer:
      "BIM enables better coordination, early clash detection, accurate documentation, and informed decision-making, helping reduce rework, costs, and delays.",
  },
  {
    id: "start",
    order: 5,
    question: "How do we get started with bimgrafX?",
    answer:
      "Share your project requirements with our team. We will assess the scope, understand your objectives, and recommend a suitable approach.",
  },
  {
    id: "existing-models",
    order: 6,
    question: "Can you work with our existing project models?",
    answer:
      "Yes. We can work with existing drawings, BIM models, and project documentation to support modelling, coordination, and further development.",
  },
  {
    id: "international",
    order: 7,
    question: "Do you support international projects?",
    answer:
      "We collaborate with project teams remotely through digital workflows, enabling seamless coordination across different locations.",
  },
  {
    id: "duration",
    order: 8,
    question: "How long does a typical BIM project take?",
    answer:
      "Timelines depend on the project scope, complexity, level of detail, and deliverables. We establish a delivery schedule based on your requirements.",
  },
];
