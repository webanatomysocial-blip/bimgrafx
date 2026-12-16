import Image from "next/image";
import { ArticleBody } from "@/components/website/insights/ArticleBody/ArticleBody";
import { projectDetail } from "@/content/website";
import type { ProjectDetail } from "@/lib/api/types";
import styles from "./ProjectOverview.module.css";

// Overview text, project facts and the gallery in the admin-configured order. The reference has no gallery design:
// the gallery is a plain stack of images in the same column, and it is omitted when the project has none.
export function ProjectOverview({ project }: { project: ProjectDetail }) {
  const facts = [
    [projectDetail.metaLabels.client, project.clientName],
    [projectDetail.metaLabels.location, project.location],
    [projectDetail.metaLabels.country, project.country],
    [projectDetail.metaLabels.year, project.projectYear ? String(project.projectYear) : null],
    [projectDetail.metaLabels.area, project.projectArea],
    [projectDetail.metaLabels.services, project.services.map((service) => service.name).join(", ") || null],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  return (
    <section className={styles.section} aria-label="Project overview">
      <div className={styles.inner}>
        {project.description.trim() ? (
          <div className={styles.overview}>
            <p className={styles.label}>{projectDetail.overviewLabel}</p>
            <div className={styles.description}>
              <ArticleBody html={project.description} />
            </div>
          </div>
        ) : null}
        {facts.length > 0 ? (
          <dl className={styles.facts}>
            {facts.map(([label, value]) => (
              <div key={label} className={styles.fact}>
                <dt className={styles.factLabel}>{label}</dt>
                <dd className={styles.factValue}>{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {project.gallery.length > 0 ? (
          <div className={styles.gallery}>
            {project.gallery.map((item) =>
              item.url ? (
              <figure key={item.id} className={styles.figure}>
                <Image
                  src={item.url}
                  alt={item.altText ?? item.caption ?? ""}
                  width={item.width ?? 1600}
                  height={item.height ?? 900}
                  sizes="(min-width: 1200px) 816px, 100vw"
                  className={styles.image}
                />
                {item.caption ? <figcaption className={styles.caption}>{item.caption}</figcaption> : null}
              </figure>
              ) : null,
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
