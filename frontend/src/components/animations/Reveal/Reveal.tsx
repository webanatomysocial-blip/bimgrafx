"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { joinClasses } from "@/lib/join-classes";
import styles from "./Reveal.module.css";

export type RevealVariant = "fade" | "opacity" | "mask" | "clip" | "stagger";

type RevealProps = {
  variant?: RevealVariant;
  delay?: number;
  /** Start offset in px for the fade and slide variants (default 32). */
  distance?: number;
  /** Seconds (default 0.9). */
  duration?: number;
  className?: string;
  children: ReactNode;
};

// Scroll-triggered entrance. Animates transform and opacity only, once per element.
// Children stay visible in the HTML; GSAP takes over after hydration, and reduced motion skips it.
export function Reveal({ variant = "fade", delay = 0, distance = 32, duration = 0.9, className, children }: RevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || reduced) return;

      // "mask" animates an inner wrapper that sits inside the overflow-hidden root.
      const target = variant === "mask" ? root.firstElementChild : variant === "stagger" ? Array.from(root.children) : root;
      if (!target) return;

      // "opacity" fades in place: the reference section headings fade without moving.
      const from =
        variant === "clip" ? { clipPath: "inset(0 0 100% 0)" }
        : variant === "mask" ? { yPercent: 110 }
        : variant === "opacity" ? { opacity: 0 }
        : { opacity: 0, y: distance };
      const to =
        variant === "clip" ? { clipPath: "inset(0 0 0% 0)" }
        : variant === "mask" ? { yPercent: 0 }
        : variant === "opacity" ? { opacity: 1 }
        : { opacity: 1, y: 0 };

      gsap.fromTo(target, from, {
        ...to,
        delay,
        duration,
        ease: "power3.out",
        stagger: variant === "stagger" ? 0.08 : 0,
        scrollTrigger: { trigger: root, start: "top 85%", once: true },
      });
    },
    { scope: rootRef, dependencies: [variant, delay, distance, duration, reduced] },
  );

  if (variant === "mask") {
    return (
      <div ref={rootRef} className={joinClasses(styles.maskRoot, className)}>
        <div className={styles.maskInner}>{children}</div>
      </div>
    );
  }

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
