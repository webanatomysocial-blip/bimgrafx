import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectsList, ProjectsListSkeleton } from "@/components/website/projects/ProjectsList/ProjectsList";
import { PageHero } from "@/components/website/shared/PageHero/PageHero";
import { projectsHero } from "@/content/website";
import { getPageMetadata } from "@/lib/seo/metadata";
import { UNDER_DEVELOPMENT_ROBOTS } from "@/lib/website/routes";
import { pageSeo } from "./seo";

// Noindex is still forced: the page is built but not approved yet (see lib/website/routes.ts).
export async function generateMetadata(): Promise<Metadata> {
  return { ...(await getPageMetadata(pageSeo.key)), robots: UNDER_DEVELOPMENT_ROBOTS };
}

type ProjectsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default function ProjectsPage({ searchParams }: ProjectsPageProps) {
  return (
    <>
      <PageHero
        titleId="projects-title"
        title={projectsHero.title}
        intro={projectsHero.intro}
        ctaLabel={projectsHero.ctaLabel}
        ctaHref={projectsHero.ctaHref}
        image={projectsHero.image}
      />
      <Suspense fallback={<ProjectsListSkeleton />}>
        <ProjectsList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
