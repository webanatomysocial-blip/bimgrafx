"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import styles from "./EngageSection.module.css";

// Cards slide in from the outside toward the centre as the grid scrolls into view (scrubbed, measured on the reference).
// Left-column cards start 196px to the right; right-column cards start 196px to the left. Icons grow from 30% scale.
export function EngageGrid({ children }: { children: ReactNode }) {
  const gridRef = useRef<HTMLUListElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const grid = gridRef.current;
      if (!grid || reduced) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-engage-card]", grid);
      cards.forEach((card) => {
        const fromX = card.dataset.side === "left" ? 196 : -196;
        const icon = card.querySelector<HTMLElement>("[data-engage-icon]");
        const scrollTrigger = { trigger: card, start: "top 57%", end: "top -65%", scrub: 1 };
        gsap.fromTo(card, { x: fromX, opacity: 0.2 }, { x: 0, opacity: 1, ease: "power1.inOut", scrollTrigger });
        if (icon) gsap.fromTo(icon, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, ease: "power1.inOut", scrollTrigger });
      });
    },
    { scope: gridRef, dependencies: [reduced] },
  );

  return (
    <ul ref={gridRef} className={styles.grid}>
      {children}
    </ul>
  );
}
