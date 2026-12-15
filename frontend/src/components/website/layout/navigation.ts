// Site navigation, from the reference's menu and footer links. Routes other than "/" are not built yet, so they return 404 until their phase.
// Move this to CMS settings once the navigation is editable (see docs/PUBLIC-FRONTEND-PLAN.md).
export type SiteNavItem = { label: string; href: string };

export const siteNavigation: SiteNavItem[] = [
  { label: "About us", href: "/about" },
  { label: "Our Portfolio", href: "/portfolio" },
  { label: "Services", href: "/what-we-offer" },
  { label: "Insights", href: "/blog" },
  { label: "Contact", href: "/contact" },
];
