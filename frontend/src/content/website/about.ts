// Source: reference "About" page (https://bimgrafxv2.framer.website/about), measured at 1440px.
// Copy is the reference's. PROVISIONAL (confirm with the client before launch):
// - aboutStory: "1997" founding year. It conflicts with the homepage "10 years" claim; do not add other dates or statistics.
// - journeyTimeline: the "1997–1999" entry is the only dated item. Every "Year" value is the reference's placeholder, not a date.
// - Timeline and team bodies describe history and people as the reference states them; treat them as unconfirmed.

// linkedin: the member's profile URL. Not yet supplied for any member, so the icon is shown but is not a link.
// profileSlug links the card to /team/[slug]. Only leaders with approved biography content (leaders.ts) carry it.
export type AboutPerson = { name: string; role: string; location?: string; image: string; linkedin?: string; profileSlug?: string };

export const aboutHero = {
  title: "About",
  intro: "We bring architecture, engineering, and technology together to shape a smarter, more connected built environment.",
  ctaLabel: "Our Work",
  ctaHref: "/projects",
  image: "/assets/about/hero.webp",
  // The reference fits this title to the 680px copy width: 248px at -0.05em (measured from its text rectangle).
  titleFit: { fontSize: "248px", letterSpacing: "-0.05em", lineHeight: "199px" },
  // The reference's intro breaks before "to", so its box is 660px wide (the shared hero uses 680px).
  introWidth: "660px",
};

export const aboutStory = {
  label: "Story",
  title:
    "What began in 1997 as part of the Samhita Group has evolved into a global BIM and digital engineering practice, connecting architecture, engineering, and technology to transform the built environment.",
  body:
    "With over 100 skilled professionals across India, the UAE, and the USA, we support consultants, contractors, and owners throughout the project lifecycle — from small-scale interiors to complex developments spanning millions of square feet.",
};

export const journeyTimeline = {
  label: "Timeline",
  title: "Our Journey",
  items: [
    { year: "1997–1999", title: "The Beginning", body: "Established Samhita Visualisation Training, later becoming an Autodesk Authorized Training Centre.", image: "/assets/about/timeline/beginning.webp" },
    { year: "2000–2002", title: "Going Global", body: "Bhanu joined MSCEB in Bahrain, beginning his international professional journey.", image: "/assets/about/timeline/going-global.webp" },
    { year: "Year", title: "Technology Partnerships", body: "Became an authorized distributor for 4MSA, Maxon and Google SketchUp.", image: "/assets/about/timeline/technology-partnerships.webp" },
    { year: "Year", title: "Expanding Expertise", body: "Bhanu joined GHD in Abu Dhabi, expanding his international AEC experience.", image: "/assets/about/timeline/expanding-expertise.webp" },
    { year: "Year", title: "Building Together", body: "Established Samhita Integrated Solutions, bringing industry professionals and expertise together.", image: "/assets/about/timeline/building-together.webp" },
    { year: "Year", title: "Advancing into BIM", body: "Established an Autodesk BIM Authorized Training Centre and launched BIM project services.", image: "/assets/about/timeline/advancing-into-bim.webp" },
  ],
};

export const visionMission = {
  label: "Vision & Mission",
  title: "Building better through technology.",
  items: [
    {
      number: "01",
      title: "Vision",
      body:
        "To shape a smarter, more connected built environment by advancing BIM, digital engineering, and technology-driven innovation across the global AEC industry.",
    },
    {
      number: "02",
      title: "Mission",
      body:
        "To empower architects, engineers, contractors, and owners with intelligent digital solutions that simplify complexity, enhance collaboration, and improve project delivery across the building lifecycle.",
    },
  ],
};

export const officePreview = {
  image: "/assets/about/office-preview.webp",
  tag: "Office Preview",
};

export const teamSection = {
  label: "Team",
  title: "Meet the Minds Behind bimgrafX.",
  intro:
    "Our team of architects, engineers, and BIM specialists brings together diverse expertise, innovative thinking, and a shared commitment to delivering excellence.",
  ctaLabel: "Join Our Team",
  ctaHref: "/careers",
  leaders: [
    { name: "Bhanu G", role: "Founder, CEO & Principal Architect", location: "INDIA & UAE", image: "/assets/about/team/bhanu-g.webp", profileSlug: "bhanu-g" },
    { name: "Srinivasa M", role: "Director of Strategy & Operations", location: "USA", image: "/assets/about/team/srinivasa-m.webp" },
    { name: "Venkata S", role: "Chief Projects Officer", location: "INDIA & UAE", image: "/assets/about/team/venkata-s.webp" },
    { name: "Sudheer D", role: "Chief Operating Officer", location: "INDIA & UAE", image: "/assets/about/team/sudheer-d.webp" },
  ] satisfies AboutPerson[],
  groups: [
    {
      label: "Technical Leadership",
      people: [
        { name: "Ajay A", role: "Studio Lead", image: "/assets/about/team/ajay-a.webp" },
        { name: "Shafi Sk", role: "Architecture BIM Lead", image: "/assets/about/team/shafi-sk.webp" },
        { name: "Ravikumar V", role: "Graphics Lead", image: "/assets/about/team/ravikumar-v.webp" },
        { name: "Sai Jagadish U", role: "MEP BIM Lead", image: "/assets/about/team/sai-jagadish-u.webp" },
        { name: "Sai Teja K", role: "BIM Coordinator – MEP", image: "/assets/about/team/sai-teja-k.webp" },
        { name: "Abishek A", role: "Asst. BIM Manager", image: "/assets/about/team/abishek-a.webp" },
        { name: "Jaya G", role: "Sr. BIM Coordinator – AEC", image: "/assets/about/team/jaya-g.webp" },
        { name: "Raja Sekhar K", role: "BIM & Digital Innovation Lead", image: "/assets/about/team/raja-sekhar-k.webp" },
        { name: "Satish K", role: "Sr. BIM Engineer", image: "/assets/about/team/satish-k.webp" },
        { name: "Shailesh Naidu D", role: "Architectural Visualiser", image: "/assets/about/team/shailesh-naidu-d.webp" },
        { name: "Vineeth S", role: "Sr. BIM Architect", image: "/assets/about/team/vineeth-s.webp" },
        { name: "Leelavathi M", role: "Sr. BIM Engineer – AEC", image: "/assets/about/team/leelavathi-m.webp" },
        { name: "Navaneetha N", role: "Sr. BIM Coordinator – AEC", image: "/assets/about/team/navaneetha-n.webp" },
        { name: "Ashwin Preetham A", role: "Architecture BIM Lead", image: "/assets/about/team/ashwin-preetham-a.webp" },
        { name: "Indraja S", role: "BIM Architect", image: "/assets/about/team/indraja-s.webp" },
        { name: "Sreekanth P", role: "Sr. BIM Engineer", image: "/assets/about/team/sreekanth-p.webp" },
      ] satisfies AboutPerson[],
    },
    {
      label: "Operational Leadership",
      people: [
        { name: "Radhika G", role: "Chief Financial Officer", image: "/assets/about/team/radhika-g.webp" },
        { name: "Ravindra K", role: "HR Manager", image: "/assets/about/team/ravindra-k.webp" },
        { name: "Jyothi C", role: "Finance Associate", image: "/assets/about/team/jyothi-c.webp" },
        { name: "Naresh M", role: "Associate Director", image: "/assets/about/team/naresh-m.webp" },
        { name: "Vijay S", role: "Office Manager Middle East", image: "/assets/about/team/vijay-s.webp" },
        { name: "Shambaditya D", role: "Sr. Business Development Manager USA", image: "/assets/about/team/shambaditya-d.webp" },
        { name: "Divya A", role: "Sr. HR Executive", image: "/assets/about/team/divya-a.webp" },
      ] satisfies AboutPerson[],
    },
  ],
};

export const lifeAtBimgrafx = {
  label: "Life at bimgrafX",
  lines: ["Beyond Work.", "Together as One."],
  images: Array.from({ length: 11 }, (_, index) => `/assets/about/life/${String(index + 1).padStart(2, "0")}.webp`),
};
