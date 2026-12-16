import type { Metadata } from "next";
import { EventsList } from "@/components/website/events/EventsList/EventsList";
import { PageHero } from "@/components/website/shared/PageHero/PageHero";
import { eventsHero, events } from "@/content/website";
import { getPageMetadata } from "@/lib/seo/metadata";
import { UNDER_DEVELOPMENT_ROBOTS } from "@/lib/website/routes";
import { pageSeo } from "./seo";

// Noindex is still forced: the page is built but not approved yet (see lib/website/routes.ts).
export async function generateMetadata(): Promise<Metadata> {
  return { ...(await getPageMetadata(pageSeo.key)), robots: UNDER_DEVELOPMENT_ROBOTS };
}

export default function EventsPage() {
  return (
    <>
      <PageHero
        titleId="events-title"
        title={eventsHero.title}
        intro={eventsHero.intro}
        ctaLabel={eventsHero.ctaLabel}
        ctaHref={eventsHero.ctaHref}
        image={eventsHero.image}
      />
      <EventsList events={events} />
    </>
  );
}
