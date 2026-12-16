import Image from "next/image";
import type { ProjectDetail } from "@/lib/api/types";
import styles from "./ProjectHero.module.css";

// Full-height band with the project cover, and the title and intro in a centred 816px column (x 312 to 1128 at 1440px).
// Without a cover, the band is plain black: no placeholder photo is invented.
export function ProjectHero({ project }: { project: ProjectDetail }) {
  const cover = project.coverImage?.url ? project.coverImage : null;
  return (
    <section className={styles.hero} data-has-cover={cover ? "true" : "false"} aria-labelledby="project-title">
      {cover ? (
        <Image
          src={cover.url!}
          alt={cover.altText ?? ""}
          fill
          priority
          sizes="100vw"
          className={styles.image}
        />
      ) : null}
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 id="project-title" className={styles.title}>
            {project.title}
          </h1>
          {project.excerpt ? <p className={styles.intro}>{project.excerpt}</p> : null}
        </div>
      </div>
    </section>
  );
}
