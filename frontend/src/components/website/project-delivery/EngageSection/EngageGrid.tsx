"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import styles from "./EngageSection.module.css";

// Reference (measured at 1440, 50 px samples), in scroll px. Three layers, all scroll-linked:
// - cards: the grid is ~140px from the top from scroll 3600 and holds to 4100, then releases with the page. Before that
//   it rises into place (about 81px at 3500). The left and right cards slide from 196px outwards to 0 from 3370 to 3912.
// - portrait: scales from 0 (top centre origin) to 370 x 556 from 3142 to 3912 and fades in. Its top moves about
//   0.42 of the scroll speed (its offset from the cards: +140px at 3500, 0 at 3950), so it lags the cards and pins at
//   3950, releasing at 4100 with them.
// Timeline time is scroll minus 3142.
const SPAN = 770; // 3912 - 3142: the timeline length.
const CARD_TRAVEL = { from: 228, duration: 542 }; // 3370 - 3142, 3912 - 3370.
// Keyframes are [time, px]: time is scroll minus 3142 (3500 is 358, 3600 is 458, 3912 is 770).
const CARD_RISE: Array<[number, number]> = [[358, -81], [458, 0]];
const PORTRAIT_OFFSET: Array<[number, number]> = [[358, 140], [458, 171], [558, 116], [658, 62], [758, 7], [770, 0]];

// Keyframes [time, value] as linear segments. The first value holds from the start of the timeline.
function keyframes(timeline: gsap.core.Timeline, target: gsap.TweenTarget, prop: "y", points: Array<[number, number]>) {
  timeline.set(target, { [prop]: points[0][1] }, 0);
  for (let i = 1; i < points.length; i++) {
    const [at, value] = points[i];
    timeline.to(target, { [prop]: value, ease: "none", duration: at - points[i - 1][0] }, points[i - 1][0]);
  }
}

export function EngageGrid({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const reduced = usePrefersReducedMotion();

  // Desktop only (1200px+): below that the cards are stacked and not pinned. Reduced motion builds nothing.
  // The trigger starts 910px below the viewport top (scroll 3142) and ends at the 140px pin (scroll 3912), so the
  // timeline is scroll-linked and the sticky grid takes over at the end. The matchMedia instance is reverted on a
  // breakpoint change, on a reduced-motion change and on unmount. useGSAP is not used: its context revert does not
  // cover a matchMedia created inside it.
  useEffect(() => {
    const stage = stageRef.current;
    const grid = gridRef.current;
    if (!stage || !grid || reduced) return;
    const media = gsap.matchMedia();
    media.add("(min-width: 1200px)", () => {
      // Start 910px below the viewport top (scroll 3142) and end at the cards' 140px line (scroll 3912) of a grid whose layout top is 3740.
      const timeline = gsap.timeline({ scrollTrigger: { trigger: stage, start: "top 598px", end: "top -172px", scrub: true } });
      const photo = grid.querySelector<HTMLElement>("[data-engage-photo]");
      if (photo) {
        timeline.fromTo(photo, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, ease: "none", duration: SPAN }, 0);
        keyframes(timeline, photo, "y", PORTRAIT_OFFSET);
      }
      keyframes(timeline, grid, "y", [...CARD_RISE, [SPAN, 0]]);
      gsap.utils.toArray<HTMLElement>("[data-engage-card]", grid).forEach((card) => {
        const fromX = card.dataset.side === "left" ? 196 : -196;
        const icon = card.querySelector<HTMLElement>("[data-engage-icon]");
        timeline.fromTo(card, { x: fromX, opacity: 0.2 }, { x: 0, opacity: 1, ease: "none", duration: CARD_TRAVEL.duration }, CARD_TRAVEL.from);
        if (icon) timeline.fromTo(icon, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, ease: "power1.inOut", duration: CARD_TRAVEL.duration }, CARD_TRAVEL.from);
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
