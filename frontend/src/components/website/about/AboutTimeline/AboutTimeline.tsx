"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Container } from "@/components/website/shared/Container/Container";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { journeyTimeline } from "@/content/website";
import styles from "./AboutTimeline.module.css";

// One click moves one card in 450 ms with cubic-bezier(0.22, 1, 0.36, 1) (brief). Dragging follows the pointer; on release
// the track moves to the nearest card, and a quarter of a card counts as the next one. There is no autoplay.
// Reference (measured on Next clicks): one card step (364px) takes about 1.06s on cubic-bezier(0.22, 1, 0.36, 1), after a
// short start delay. Dragging follows the pointer 1:1 and snaps to the nearest card on release, as the reference does.
const STEP_MS = 1060;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const DRAG_SNAP = 0.25;

// Three copies of the milestones make a seamless loop. The visible position stays in the middle copy and wraps by one
// copy's width with no animation. The copies are identical, so the wrap does not show. Copies 0 and 2 are hidden from
// assistive technology.
export function AboutTimeline() {
  const { items } = journeyTimeline;
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const previous = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const view = viewport.current;
    const node = track.current;
    const prev = previous.current;
    const nxt = next.current;
    if (!view || !node || !prev || !nxt) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const s = { x: 0, period: 0, step: 0, dragging: false, startX: 0, baseX: 0 };

    const apply = (animate: boolean) => {
      node.style.transition = animate && !reduced.matches ? `transform ${STEP_MS}ms ${EASE}` : "none";
      node.style.transform = `translate3d(${s.x}px, 0, 0)`;
    };

    // Start with the middle copy's first milestone at the left page padding.
    const measure = () => {
      const first = node.querySelector<HTMLElement>("li");
      if (!first) return;
      s.step = first.getBoundingClientRect().width + (parseFloat(getComputedStyle(node).columnGap) || 0);
      s.period = s.step * items.length;
      s.x = -s.period;
      apply(false);
    };

    // Keeps the position inside the middle copy, so the track never runs out of cards in either direction.
    const normalise = () => {
      const offset = -s.x;
      s.x = -((((offset % s.period) + s.period) % s.period) + s.period);
    };

    const moveTo = (x: number) => {
      s.x = x;
      apply(true);
    };

    const onEnd = (event: TransitionEvent) => {
      if (event.target !== node) return; // card transitions (photo hover) bubble up too
      normalise();
      apply(false);
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      s.dragging = true;
      s.startX = event.clientX;
      s.baseX = s.x;
      view.setPointerCapture(event.pointerId);
      apply(false);
    };
    const onMove = (event: PointerEvent) => {
      if (!s.dragging) return;
      s.x = s.baseX + (event.clientX - s.startX);
      apply(false);
    };
    const onUp = (event: PointerEvent) => {
      if (!s.dragging) return;
      s.dragging = false;
      if (view.hasPointerCapture(event.pointerId)) view.releasePointerCapture(event.pointerId);
      const k = (s.x - s.baseX) / s.step;
      moveTo(s.baseX + Math.round(k + DRAG_SNAP * Math.sign(k)) * s.step);
    };

    // A positive direction moves to the next milestone, so the track moves left.
    const onPrev = () => moveTo(s.x + s.step);
    const onNext = () => moveTo(s.x - s.step);

    measure();
    node.addEventListener("transitionend", onEnd);
    view.addEventListener("pointerdown", onDown);
    view.addEventListener("pointermove", onMove);
    view.addEventListener("pointerup", onUp);
    view.addEventListener("pointercancel", onUp);
    prev.addEventListener("click", onPrev);
    nxt.addEventListener("click", onNext);
    const resize = new ResizeObserver(measure);
    resize.observe(view);

    return () => {
      node.removeEventListener("transitionend", onEnd);
      view.removeEventListener("pointerdown", onDown);
      view.removeEventListener("pointermove", onMove);
      view.removeEventListener("pointerup", onUp);
      view.removeEventListener("pointercancel", onUp);
      prev.removeEventListener("click", onPrev);
      nxt.removeEventListener("click", onNext);
      resize.disconnect();
    };
  }, [items]);

  return (
    <section className={styles.section} aria-labelledby="about-journey-title">
      <Container variant="wide" className={styles.inner}>
        <div className={styles.header}>
          <div className={styles.heading}>
            <SectionLabel tone="dark" className={styles.label}>
              {journeyTimeline.label}
            </SectionLabel>
            <h2 id="about-journey-title" className={styles.title}>
              {journeyTimeline.title}
            </h2>
          </div>
          <div className={styles.controls}>
            <button ref={previous} type="button" className={`${styles.arrow} ${styles.arrowPrev}`} aria-label="Previous milestone">
              <Image src="/assets/about/timeline/arrow-prev.webp" alt="" width={40} height={40} className={styles.arrowImage} />
            </button>
            <button ref={next} type="button" className={`${styles.arrow} ${styles.arrowNext}`} aria-label="Next milestone">
              <Image src="/assets/about/timeline/arrow-next.webp" alt="" width={40} height={40} className={styles.arrowImage} />
            </button>
          </div>
        </div>
      </Container>
      <div ref={viewport} className={styles.viewport}>
        <ul ref={track} className={styles.track}>
          {[0, 1, 2].flatMap((copy) =>
            items.map((item) => (
              <li key={`${copy}-${item.title}`} className={styles.card} aria-hidden={copy !== 1 || undefined}>
                <div className={styles.media}>
                  <Image src={item.image} alt="" fill sizes="288px" className={styles.image} draggable={false} />
                </div>
                <p className={styles.year}>{item.year}</p>
                <h3 className={styles.cardTitle}>{item.title}</h3>
                <p className={styles.cardBody}>{item.body}</p>
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
