"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { ProjectSummary } from "@/lib/api/types";
import styles from "./HomeFeaturedProjects.module.css";

// The carousel loops. It advances one card every 2.5 s on its own (reference), and each arrow moves one card.
// A move takes 500 ms, cubic-bezier(0.22, 1, 0.36, 1) (brief). The reference's fitted move is 1075 ms.
// Dragging follows the pointer; on release the track snaps to a card, forward when the drag passes a quarter of a card.
const STEP_MS = 500;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const AUTOPLAY_MS = 2500;
const DRAG_SNAP = 0.25;

// Three copies of the projects make a seamless loop. The visible position is kept within the middle copy and wraps
// by one copy's width without animation. The copies are identical, so the wrap is not visible.
export function ProjectsCarousel({ projects }: { projects: readonly ProjectSummary[] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const state = useRef({ x: 0, period: 0, step: 0, dragging: false, moved: false, timer: 0 as number | undefined });

  useEffect(() => {
    const node = track.current;
    const view = viewport.current;
    if (!node || !view || projects.length === 0) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const s = state.current;

    const measure = () => {
      const first = node.querySelector<HTMLElement>("li");
      if (!first) return;
      // One card plus the gap the stylesheet sets (it changes at 1200px).
      s.step = first.getBoundingClientRect().width + (parseFloat(getComputedStyle(node).columnGap) || 0);
      s.period = s.step * projects.length;
      // Start with the first project of the middle copy at the left page padding.
      s.x = -s.period;
      apply(false);
    };

    // Keeps x in the middle copy: -x stays between one and two periods.
    const normalise = () => {
      const offset = -s.x;
      s.x = -(((offset % s.period) + s.period) % s.period + s.period);
    };

    const apply = (animate: boolean) => {
      node.style.transition = animate && !reduced.matches ? `transform ${STEP_MS}ms ${EASE}` : "none";
      node.style.transform = `translate3d(${s.x}px, 0, 0)`;
    };

    const schedule = () => {
      window.clearTimeout(s.timer);
      if (reduced.matches || document.hidden) return;
      s.timer = window.setTimeout(() => {
        if (!s.dragging) move(1);
        else schedule();
      }, AUTOPLAY_MS);
    };

    const moveTo = (x: number) => {
      s.x = x;
      apply(true);
      schedule();
    };

    // direction +1 moves to the next project (the track moves left).
    const move = (direction: 1 | -1) => {
      moveTo(s.x - direction * s.step);
    };

    const onEnd = () => {
      normalise();
      apply(false);
    };

    // Drag
    let startX = 0;
    let baseX = 0;
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      s.dragging = true;
      s.moved = false;
      startX = event.clientX;
      baseX = s.x;
      window.clearTimeout(s.timer);
      view.setPointerCapture(event.pointerId);
      apply(false);
    };
    const onMove = (event: PointerEvent) => {
      if (!s.dragging) return;
      const dx = event.clientX - startX;
      if (Math.abs(dx) > 5) s.moved = true;
      s.x = baseX + dx;
      apply(false);
    };
    const onUp = (event: PointerEvent) => {
      if (!s.dragging) return;
      s.dragging = false;
      if (view.hasPointerCapture(event.pointerId)) view.releasePointerCapture(event.pointerId);
      const k = (s.x - baseX) / s.step;
      const n = Math.round(k + DRAG_SNAP * Math.sign(k));
      moveTo(baseX + n * s.step);
    };
    // A drag must not end as a click on a project link.
    const onClick = (event: MouseEvent) => {
      if (s.moved) {
        event.preventDefault();
        event.stopPropagation();
        s.moved = false;
      }
    };

    measure();
    schedule();
    node.addEventListener("transitionend", onEnd);
    view.addEventListener("pointerdown", onDown);
    view.addEventListener("pointermove", onMove);
    view.addEventListener("pointerup", onUp);
    view.addEventListener("pointercancel", onUp);
    view.addEventListener("click", onClick, true);
    const resize = new ResizeObserver(() => {
      measure();
      schedule();
    });
    resize.observe(view);
    const visibility = () => (document.hidden ? window.clearTimeout(s.timer) : schedule());
    document.addEventListener("visibilitychange", visibility);

    // The arrows call move() through data attributes, so the markup stays plain.
    const onArrow = (event: Event) => {
      const direction = (event.currentTarget as HTMLElement).dataset.direction === "prev" ? -1 : 1;
      move(direction as 1 | -1);
    };
    const arrows = Array.from(document.querySelectorAll<HTMLButtonElement>(`[data-carousel="${view.dataset.carousel}"] [data-direction]`));
    arrows.forEach((arrow) => arrow.addEventListener("click", onArrow));

    return () => {
      window.clearTimeout(s.timer);
      node.removeEventListener("transitionend", onEnd);
      view.removeEventListener("pointerdown", onDown);
      view.removeEventListener("pointermove", onMove);
      view.removeEventListener("pointerup", onUp);
      view.removeEventListener("pointercancel", onUp);
      view.removeEventListener("click", onClick, true);
      resize.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      arrows.forEach((arrow) => arrow.removeEventListener("click", onArrow));
    };
  }, [projects]);

  const copies = [0, 1, 2];
  return (
    <div className={styles.carousel} data-carousel="featured">
      <div ref={viewport} className={styles.viewport} data-carousel="featured">
        <ul ref={track} className={styles.track} aria-label="Featured projects">
          {copies.flatMap((copy) =>
            projects.map((project, index) => {
              const cover = project.coverImage?.url ? project.coverImage : null;
              const hidden = copy !== 1;
              return (
                <li key={`${copy}-${project.id}`} className={styles.card} aria-hidden={hidden || undefined}>
                  <Link href={`/projects/${project.slug}`} className={styles.cardLink} tabIndex={hidden ? -1 : undefined} draggable={false}>
                    <div className={styles.cardMedia}>
                      {cover ? (
                        <Image
                          src={cover.url!}
                          alt={hidden ? "" : (cover.altText ?? "")}
                          fill
                          sizes="(min-width: 1200px) 48vw, 82vw"
                          className={styles.cardImage}
                          priority={copy === 1 && index < 2}
                        />
                      ) : null}
                    </div>
                    <div className={styles.cardRow}>
                      {project.projectYear ? <p className={styles.cardYear}>{project.projectYear}</p> : null}
                      <h3 className={styles.cardTitle}>{project.title}</h3>
                    </div>
                  </Link>
                </li>
              );
            }),
          )}
        </ul>
      </div>
      <div className={styles.controls}>
        <button type="button" className={styles.arrow} data-direction="prev" aria-label="Previous project">
          <Image src="/assets/icons/cta-arrow.svg" alt="" width={18} height={18} unoptimized className={styles.arrowPrev} />
        </button>
        <button type="button" className={`${styles.arrow} ${styles.arrowNext}`} data-direction="next" aria-label="Next project">
          <Image src="/assets/icons/cta-arrow.svg" alt="" width={18} height={18} unoptimized className={styles.arrowIcon} />
        </button>
      </div>
    </div>
  );
}
