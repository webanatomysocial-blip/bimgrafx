"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { joinClasses } from "@/lib/join-classes";
import styles from "./Parallax.module.css";

type ParallaxProps = {
  /** Percent of the layer's own height that it may travel in each direction. Keep it at 8 or less so the layer still covers the frame. */
  speed?: number;
  className?: string;
  children: ReactNode;
};

// The frame clips, and the layer is 120% tall, so it can move without showing an edge. Parallax is off under reduced motion.
export function Parallax({ speed = 8, className, children }: ParallaxProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const frame = frameRef.current;
      const layer = layerRef.current;
      if (!frame || !layer || reduced) return;

      gsap.fromTo(
        layer,
        { yPercent: -speed },
        {
          yPercent: speed,
          ease: "none",
          scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    },
    { scope: frameRef, dependencies: [speed, reduced] },
  );

  return (
    <div ref={frameRef} className={joinClasses(styles.frame, className)}>
      <div ref={layerRef} className={styles.layer}>
        {children}
      </div>
    </div>
  );
}
