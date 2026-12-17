import { Button } from "@/components/website/shared/Button/Button";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { featuredProjectsCopy } from "@/content/website";
import { getProjects } from "@/lib/cms/cached";
import type { ProjectSummary } from "@/lib/api/types";
import { ProjectsCarousel } from "./ProjectsCarousel";
import { ProjectReveal } from "./ProjectReveal";
import styles from "./HomeFeaturedProjects.module.css";

// Featured, published projects from the portfolio CMS, in the same order as the Projects listing. The public API returns
// published projects only (drafts and archived never appear). A failed read throws, as on the Projects listing, so an outage is never shown or cached as an empty list.
export async function HomeFeaturedProjects() {
  const envelope = await getProjects({ featured: true, limit: 12 });
  const projects: ProjectSummary[] = envelope?.data ?? [];
  const lead = projects.find((project) => project.coverImage?.url) ?? null;

  return (
    <>
      <Section className={styles.section} label={featuredProjectsCopy.title}>
        <ArchitecturalGrid variant="light" className={styles.gridLines} />
        <Container variant="wide" className={styles.inner}>
          <div className={styles.heading}>
            <h2 className={styles.title}>{featuredProjectsCopy.title}</h2>
            <Button href={featuredProjectsCopy.ctaHref ?? "/projects"} className={styles.more}>
              {featuredProjectsCopy.ctaLabel}
            </Button>
          </div>
          {projects.length === 0 ? (
            <p className={styles.empty} role="status">
              No featured projects are published yet.
            </p>
          ) : (
            <ProjectsCarousel projects={projects} />
          )}
        </Container>
      </Section>
      {lead?.coverImage?.url ? (
        <ProjectReveal
          src={lead.coverImage.url}
          alt={lead.coverImage.altText ?? lead.title}
          tag={[lead.category?.name, lead.location].filter(Boolean).join(" · ")}
        />
      ) : null}
    </>
  );
}
