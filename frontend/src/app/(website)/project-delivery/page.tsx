import type { Metadata } from "next";
import { DeliveryRows } from "@/components/website/project-delivery/DeliveryRows/DeliveryRows";
import { EngageSection } from "@/components/website/project-delivery/EngageSection/EngageSection";
import { PageHero } from "@/components/website/shared/PageHero/PageHero";
import { projectDeliveryHero } from "@/content/website";
import { getPageMetadata } from "@/lib/seo/metadata";
import { UNDER_DEVELOPMENT_ROBOTS } from "@/lib/website/routes";
import { pageSeo } from "./seo";

// Noindex is still forced: the page is built but not approved yet (see lib/website/routes.ts).
export async function generateMetadata(): Promise<Metadata> {
  return { ...(await getPageMetadata(pageSeo.key)), robots: UNDER_DEVELOPMENT_ROBOTS };
}

export default function ProjectDeliveryPage() {
  return (
    <>
      <PageHero
        titleId="project-delivery-title"
        title={projectDeliveryHero.title}
        intro={projectDeliveryHero.intro}
        ctaLabel={projectDeliveryHero.ctaLabel}
        ctaHref={projectDeliveryHero.ctaHref}
        image={projectDeliveryHero.image}
        titleFit={projectDeliveryHero.titleFit}
        ctaCellWidth={projectDeliveryHero.ctaCellWidth}
        ctaTone="footer"
        ctaFluid
        introWidth="600px"
        insetTop={projectDeliveryHero.insetTop}
        introGap={projectDeliveryHero.introGap}
        shade
        gridLines
        imageParallax
      />
      <DeliveryRows />
      <EngageSection />
    </>
  );
}
