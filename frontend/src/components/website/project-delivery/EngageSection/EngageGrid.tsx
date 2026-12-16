"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import styles from "./EngageSection.module.css";

// Reference: the card group pins at 140px from the top for about 600px of scroll (the stage is 1156px: 556px grid plus 600px travel).
// The cards slide in from the outside toward the centre (linear over about 600px of scroll, measured on the reference: x 310 to 114 between scroll 3500 and 4100).
// Left-column cards start 196px to the right; right-column cards start 196px to the left. Icons grow from 30% scale.
export function EngageGrid({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const reduced = usePrefersReducedMotion();

  // Desktop only (1200px+): below that the cards are stacked and not pinned. Reduced motion builds nothing.
  // The matchMedia instance is reverted on a breakpoint change, on a reduced-motion change and on unmount, which
  // removes the timeline, its ScrollTrigger and the inline transforms. useGSAP is not used here: its context revert
  // does not cover a matchMedia created inside it, and it does not revert when only the dependencies change.
  useEffect(() => {
    const stage = stageRef.current;
    const grid = gridRef.current;
    if (!stage || !grid || reduced) return;
    const media = gsap.matchMedia();
    media.add("(min-width: 1200px)", () => {
      const timeline = gsap.timeline({ scrollTrigger: { trigger: stage, start: "top 35%", end: "top -32%", scrub: 1 } });
      gsap.utils.toArray<HTMLElement>("[data-engage-card]", grid).forEach((card) => {
        const fromX = card.dataset.side === "left" ? 196 : -196;
        const icon = card.querySelector<HTMLElement>("[data-engage-icon]");
        timeline.fromTo(card, { x: fromX, opacity: 0.2 }, { x: 0, opacity: 1, ease: "none", duration: 1 }, 0);
        if (icon) timeline.fromTo(icon, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, ease: "power1.inOut", duration: 1 }, 0);
      });
    });
    return () => media.revert();
  }, [reduced]);

  return (
    <div ref={stageRef} className={styles.stage}>
      <ul ref={gridRef} className={styles.grid}>
        {children}
      </ul>
    </div>
  );
}
