// Leader biographies for /team/[slug]. Only leaders with approved biography content are listed here, and only they get a
// link from the About page. The copy is the approved text from the reference's team page (inner-team-page).
export type LeaderProfile = {
  slug: string;
  /** Name as shown in the About cards. */
  name: string;
  /** Full legal name, shown in capitals on the profile page. */
  fullName: string;
  /** Role line with the reference's separators. */
  roleLine: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  bio: readonly string[];
};

export const leaderProfiles: readonly LeaderProfile[] = [
  {
    slug: "bhanu-g",
    name: "Bhanu G",
    fullName: "Bhanu Sri Prakash Gejjala",
    roleLine: "Founder | CEO | Principal Architect",
    image: "/assets/about/team/bhanu-g.webp",
    imageWidth: 363,
    imageHeight: 454,
    bio: [
      "Bhanu is an Architect, Project Director, Integrated Project Delivery (IPD) expert, and BIM Evangelist with over 27 years of professional experience in Dubai, Abu Dhabi, Bahrain & India on various project types within the Retail, Education, Airports, Health Care, Residential, and Commercial Sectors.",
      "Bhanu specializes in large scale projects, from Design to Construction Administration, BIM consulting, Design coordination, Project Management, and possesses LEED AP and PQP sustainability certifications. He has held senior positions with MNC firms RSP, GHD in the UAE, Callison, Aedas, Woods Bagot, RTKL, HOK while employed in MSCEB, Bahrain. Bhanu practices and implements BIM processes for better project delivery.",
    ],
  },
];

export function getLeaderProfile(slug: string): LeaderProfile | undefined {
  return leaderProfiles.find((profile) => profile.slug === slug);
}

// Heading on every leader page (reference: "Our Team", white, bottom left of the photograph).
export const teamProfileTitle = "Our Team";
