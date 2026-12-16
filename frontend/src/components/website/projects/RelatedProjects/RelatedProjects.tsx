import Link from "next/link";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { ProjectCard } from "@/components/website/projects/ProjectCard/ProjectCard";
import { projectDetail } from "@/content/website";
import type { ProjectSummary } from "@/lib/api/types";
import styles from "./RelatedProjects.module.css";

// Other published projects from the CMS, in the order the API returns them. Renders nothing when there are none.
export function RelatedProjects({ projects }: { projects: ProjectSummary[] }) {
  const shown = projects.slice(0, projectDetail.relatedCount);
  if (shown.length === 0) return null;
  return (
    <Section className={styles.section} label="More projects">
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.heading}>
          <h2 className={styles.title}>{projectDetail.relatedTitle}</h2>
          <Link href={projectDetail.relatedHref} className={styles.link}>
            {projectDetail.relatedLink}
          </Link>
        </div>
        <ul className={styles.grid}>
          {shown.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
