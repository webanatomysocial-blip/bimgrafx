import Image from "next/image";
import Link from "next/link";
import type { ProjectSummary } from "@/lib/api/types";
import styles from "./ProjectCard.module.css";

// One project tile: 16:9 cover, then the title with the year on the right, and the location below when the CMS has one.
// Without a cover, the tile is a plain grey box. No placeholder photo is invented.
export function ProjectCard({ project }: { project: ProjectSummary }) {
  const cover = project.coverImage?.url ? project.coverImage : null;
  return (
    <Link href={`/projects/${project.slug}`} className={styles.card}>
      <div className={styles.media}>
        {cover ? (
          <Image
            src={cover.url!}
            alt={cover.altText ?? ""}
            width={cover.width ?? 1600}
            height={cover.height ?? 900}
            sizes="(min-width: 1200px) 529px, (min-width: 768px) 50vw, 100vw"
            className={styles.image}
          />
        ) : null}
      </div>
      <div className={styles.row}>
        <h3 className={styles.title}>{project.title}</h3>
        {project.projectYear ? <p className={styles.year}>{project.projectYear}</p> : null}
      </div>
      {project.location ? <p className={styles.location}>{project.location}</p> : null}
    </Link>
  );
}
