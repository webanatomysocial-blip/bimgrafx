import type { Metadata } from "next";
import { Suspense } from "react";
import { InsightsList, InsightsListSkeleton } from "@/components/website/insights/InsightsList/InsightsList";
import { PageHero } from "@/components/website/shared/PageHero/PageHero";
import { insightsHero } from "@/content/website";
import { getPageMetadata } from "@/lib/seo/metadata";
import { UNDER_DEVELOPMENT_ROBOTS } from "@/lib/website/routes";
import { pageSeo } from "./seo";

// Noindex is still forced: the page is built but not approved yet (see lib/website/routes.ts).
export async function generateMetadata(): Promise<Metadata> {
  return { ...(await getPageMetadata(pageSeo.key)), robots: UNDER_DEVELOPMENT_ROBOTS };
}

export default function InsightsPage() {
  return (
    <>
      <PageHero
        titleId="insights-title"
        title={insightsHero.title}
        intro={insightsHero.intro}
        ctaLabel={insightsHero.ctaLabel}
        ctaHref={insightsHero.ctaHref}
        image={insightsHero.image}
        titleTone="insights"
      />
      <Suspense fallback={<InsightsListSkeleton />}>
        <InsightsList />
      </Suspense>
    </>
  );
}
