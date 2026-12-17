"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ProjectSummary } from "@/lib/api/types";
import styles from "./HomeFeaturedProjects.module.css";

// The track scrolls natively (touch, trackpad and keyboard work). The arrows move it by one card. Cards keep the reference
// 674 px width at 1440, with a 12 px gap, so one step is 686 px.
export function ProjectsCarousel({ projects }: { projects: readonly ProjectSummary[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const update = () => {
      setAtStart(node.scrollLeft <= 1);
      setAtEnd(node.scrollLeft + node.clientWidth >= node.scrollWidth - 1);
    };
    update();
    node.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      node.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [projects.length]);

  function step(direction: 1 | -1) {
    const node = track.current;
    if (!node) return;
    const card = node.querySelector<HTMLElement>("li");
    const distance = card ? card.offsetWidth + 12 : node.clientWidth * 0.8;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollBy({ left: direction * distance, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <div className={styles.carousel}>
      <ul ref={track} className={styles.track} aria-label="Featured projects">
        {projects.map((project) => {
          const cover = project.coverImage?.url ? project.coverImage : null;
          return (
            <li key={project.id} className={styles.card}>
              <Link href={`/projects/${project.slug}`} className={styles.cardLink}>
                <div className={styles.cardMedia}>
                  {cover ? (
                    <Image
                      src={cover.url!}
                      alt={cover.altText ?? ""}
                      fill
                      sizes="(min-width: 1200px) 674px, 80vw"
                      className={styles.cardImage}
                    />
                  ) : null}
                </div>
                <div className={styles.cardRow}>
                  <h3 className={styles.cardTitle}>{project.title}</h3>
                  {project.projectYear ? <p className={styles.cardYear}>{project.projectYear}</p> : null}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className={styles.controls}>
        <button type="button" className={styles.arrow} onClick={() => step(-1)} disabled={atStart} aria-label="Previous project">
          <Image src="/assets/icons/cta-arrow.svg" alt="" width={18} height={18} unoptimized className={styles.arrowPrev} />
        </button>
        <button type="button" className={`${styles.arrow} ${styles.arrowNext}`} onClick={() => step(1)} disabled={atEnd} aria-label="Next project">
          <Image src="/assets/icons/cta-arrow.svg" alt="" width={18} height={18} unoptimized className={styles.arrowIcon} />
        </button>
      </div>
    </div>
  );
}
