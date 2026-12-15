import type { TeamMember } from "./types";

// Source: reference "Team" section. Photos not supplied, so photo is null.
export const teamIntro =
  "A multidisciplinary team of architects, engineers, BIM specialists, and project management professionals delivering precision, innovation, and quality across global projects since 1997.";

export const teamMembers: readonly TeamMember[] = [
  { id: "bhanu-g", name: "Bhanu G", role: "Founder, CEO & Principal Architect", locations: "INDIA & UAE", photo: null, order: 1 },
  { id: "srinivasa-m", name: "Srinivasa M", role: "Director of Strategy & Operations", locations: "USA", photo: null, order: 2 },
  { id: "venkata-s", name: "Venkata S", role: "Chief Projects Officer", locations: "INDIA & UAE", photo: null, order: 3 },
  { id: "sudheer-d", name: "Sudheer D", role: "Chief Operating Officer", locations: "INDIA & UAE", photo: null, order: 4 },
];
