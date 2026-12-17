"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import styles from "./HomeProcess.module.css";

// Reference Process entrance (measured on the reference DOM): each step column rises 40px and fades in, about 125ms
// apart. power4.out over about 0.88s matches the reference settle time.
// Desktop: the staircase columns share one trigger point (the list top), as on the reference, so the stagger is a delay.
// Stacked (below 1200px): each column triggers when it reaches the viewport. The list is server-rendered; GSAP takes
// over after hydration, and reduced motion skips the animation.
export function ProcessSteps({ children }: { children: ReactNode }) {
  const listRef = useRef<HTMLOListElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const list = listRef.current;
      if (!list || reduced) return;
      const steps = Array.from(list.children);
      const motion = { opacity: 0, y: 40 };
      const to = { opacity: 1, y: 0, duration: 0.88, ease: "power4.out" };
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1200px)", () => {
        gsap.fromTo(steps, motion, { ...to, stagger: 0.125, scrollTrigger: { trigger: steps[0], start: "top 85%", once: true } });
      });
      mm.add("(max-width: 1199px)", () => {
        steps.forEach((step) => {
          gsap.fromTo(step, motion, { ...to, scrollTrigger: { trigger: step, start: "top 85%", once: true } });
        });
      });
      return () => mm.revert();
    },
    { scope: listRef, dependencies: [reduced] },
  );

  return (
    <ol ref={listRef} className={styles.steps}>
      {children}
    </ol>
  );
}
