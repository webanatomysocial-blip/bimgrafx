import type { Metadata } from "next";
import { BusinessDevelopment } from "@/components/website/contact/BusinessDevelopment/BusinessDevelopment";
import { ContactEnquiry } from "@/components/website/contact/ContactEnquiry/ContactEnquiry";
import { ContactFaq } from "@/components/website/contact/ContactFaq/ContactFaq";
import { OfficeLocations } from "@/components/website/shared/OfficeLocations/OfficeLocations";
import { PageHero } from "@/components/website/shared/PageHero/PageHero";
import { contactHero } from "@/content/website";
import { readCms } from "@/lib/cms/fallback";
import { getServices } from "@/lib/cms/cached";
import { getPageMetadata } from "@/lib/seo/metadata";
import { getSiteSettings } from "@/lib/website/site-settings";
import { UNDER_DEVELOPMENT_ROBOTS } from "@/lib/website/routes";
import { pageSeo } from "./seo";

// Noindex is still forced: the page is built but not approved yet (see lib/website/routes.ts).
export async function generateMetadata(): Promise<Metadata> {
  return { ...(await getPageMetadata(pageSeo.key)), robots: UNDER_DEVELOPMENT_ROBOTS };
}

export default async function ContactPage() {
  const [settings, servicesRead] = await Promise.all([
    getSiteSettings(),
    readCms("services for the contact form", () => getServices()),
  ]);
  const services = servicesRead.status === "ok" ? servicesRead.value : null;

  return (
    <>
      <PageHero
        titleId="contact-title"
        title={contactHero.title}
        intro={contactHero.intro}
        ctaLabel={contactHero.ctaLabel}
        ctaHref={contactHero.ctaHref}
        image={contactHero.image}
      />
      <ContactEnquiry
        socialLinks={settings?.socialLinks ?? []}
        contactEmail={settings?.contactEmail ?? null}
        contactPhone={settings?.contactPhone ?? null}
        services={services?.data ?? []}
      />
      <BusinessDevelopment />
      <OfficeLocations compact />
      <ContactFaq />
    </>
  );
}
