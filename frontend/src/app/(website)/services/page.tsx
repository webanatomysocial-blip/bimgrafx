import type { Metadata } from "next";
import { IndustriesGrid } from "@/components/website/services/IndustriesGrid/IndustriesGrid";
import { ServiceShowcase } from "@/components/website/services/ServiceShowcase/ServiceShowcase";
import { ServicesEcosystem } from "@/components/website/services/ServicesEcosystem/ServicesEcosystem";
import { PageHero } from "@/components/website/shared/PageHero/PageHero";
import { serviceOverviewItems, servicesHero } from "@/content/website";
import { getPageMetadata } from "@/lib/seo/metadata";
import { UNDER_DEVELOPMENT_ROBOTS } from "@/lib/website/routes";
import { pageSeo } from "./seo";

// Noindex is still forced: the page is built but not approved yet (see lib/website/routes.ts).
export async function generateMetadata(): Promise<Metadata> {
  return { ...(await getPageMetadata(pageSeo.key)), robots: UNDER_DEVELOPMENT_ROBOTS };
}

export default function ServicesPage() {
  return (
    <>
      <PageHero
        titleId="services-title"
        title={servicesHero.title}
        intro={servicesHero.intro}
        ctaLabel={servicesHero.ctaLabel}
        ctaHref={servicesHero.ctaHref}
        image={servicesHero.image}
        titleFit={servicesHero.titleFit}
        introWidth={servicesHero.introWidth}
        insetTop={servicesHero.insetTop}
        ctaCellWidth={servicesHero.ctaCellWidth}
        shade
        shadeTone="gradient"
        gridLines
        entrance
        entranceDelay={0.13}
        ctaTone="footer"
        ctaFluid
      />
      <ServicesEcosystem />
      <ServiceShowcase items={serviceOverviewItems} />
      <IndustriesGrid />
    </>
  );
}
