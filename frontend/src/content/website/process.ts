import type { ProcessStep } from "./types";

// Source: reference "Process" section ("How We Work"). Four steps.
export const processSteps: readonly ProcessStep[] = [
  {
    id: "discover",
    number: "01",
    title: "Discover",
    summary: "We understand your project objectives, technical requirements, and scope to establish a clear direction.",
    subLabel: "Project Understanding",
    order: 1,
  },
  {
    id: "define",
    number: "02",
    title: "Define",
    summary: "We establish BIM standards, execution plans, and digital workflows aligned with your project goals.",
    subLabel: "Strategy & Planning",
    order: 2,
  },
  {
    id: "develop",
    number: "03",
    title: "Develop",
    summary: "We create, coordinate, and validate intelligent digital models across multiple disciplines.",
    subLabel: "Modelling & Coordination",
    order: 3,
  },
  {
    id: "deliver",
    number: "04",
    title: "Deliver",
    summary: "We deliver quality-checked models, documentation, and digital assets ready for the next project stage.",
    subLabel: "Quality & Handover",
    order: 4,
  },
];
