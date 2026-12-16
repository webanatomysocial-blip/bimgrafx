// Source: reference "Contact" page (https://bimgrafxv2.framer.website/contact), measured at 1440px.
// Provisional until the client confirms the wording. Offices and FAQ items are in offices.ts and faqs.ts.

export const contactHero = {
  title: "Contact",
  intro: "Let’s connect and explore how our BIM and digital engineering expertise can bring your next project to life.",
  ctaLabel: "Our Work",
  ctaHref: "/projects",
  image: "/assets/contact/hero.webp",
} as const;

export const contactEnquiry = {
  followLabel: "Follow us:",
  fields: {
    name: { label: "Name", placeholder: "John Doe" },
    phone: { label: "Phone Number", placeholder: "+00 9121 675 082" },
    email: { label: "Email", placeholder: "hello@email.com" },
  },
  serviceLabel: "Service",
  serviceEmpty: "Select service",
  messageLabel: "Message",
  messagePlaceholder: "Project inquiry...",
  submitLabel: "Send Message",
  consent: {
    before: "By submitting, you agree to our",
    terms: "Terms",
    privacy: "Privacy policy.",
  },
  // The form cannot send yet (no endpoint, recipient or SMTP approval). Shown instead of a success message.
  unavailable: "Online enquiries are not available yet.",
} as const;

export const businessDevelopment = {
  label: "Business Development Contacts",
  contacts: [
    {
      id: "vijay-s",
      name: "Vijay S",
      role: "Office Manager Middle East",
      photo: "/assets/contact/business-development/vijay-s.webp",
      // The reference has a LinkedIn icon on each card, but no profile URL was captured. The icon is left out.
    },
    {
      id: "naresh-m",
      name: "Naresh M",
      role: "Associate Director",
      photo: "/assets/contact/business-development/naresh-m.webp",
    },
    {
      id: "shambaditya-d",
      name: "Shambaditya D",
      role: "Sr. Business Development Manager USA",
      photo: "/assets/contact/business-development/shambaditya-d.webp",
    },
  ],
} as const;

export const contactFaq = {
  label: "FAQ",
  title: "Common Questions",
  intro: "Answers to the questions we hear most from clients before starting a project.",
} as const;
