import type { Metadata } from "next";
import { PageHero } from "@/components/website/shared/PageHero/PageHero";
import { AboutStory } from "@/components/website/about/AboutStory/AboutStory";
import { AboutTimeline } from "@/components/website/about/AboutTimeline/AboutTimeline";
import { AboutVisionMission } from "@/components/website/about/AboutVisionMission/AboutVisionMission";
import { OfficePreview } from "@/components/website/about/OfficePreview/OfficePreview";
import { AboutTeam } from "@/components/website/about/AboutTeam/AboutTeam";
import { LifeGallery } from "@/components/website/about/LifeGallery/LifeGallery";
import { aboutHero } from "@/content/website";
import { getPageMetadata } from "@/lib/seo/metadata";
import { UNDER_DEVELOPMENT_ROBOTS } from "@/lib/website/routes";
import { pageSeo } from "./seo";

// Noindex is still forced: the page is built but not approved yet (see lib/website/routes.ts).
export async function generateMetadata(): Promise<Metadata> {
  return { ...(await getPageMetadata(pageSeo.key)), robots: UNDER_DEVELOPMENT_ROBOTS };
}

export default function AboutPage() {
  return (
    <>
      <PageHero
        titleId="about-title"
        title={aboutHero.title}
        intro={aboutHero.intro}
        ctaLabel={aboutHero.ctaLabel}
        ctaHref={aboutHero.ctaHref}
        image={aboutHero.image}
        titleFit={aboutHero.titleFit}
        introWidth={aboutHero.introWidth}
        entrance
        shade
        gridLines
        fluidBand
      />
      <AboutStory />
      <AboutTimeline />
      <AboutVisionMission />
      <OfficePreview />
      <AboutTeam />
      <LifeGallery />
    </>
  );
}
