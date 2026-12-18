"use client";

import { type ReactNode, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

// Reference (measured in the live page): the team label, heading and paragraph share one wrapper that fades from 0 to 1
// (opacity only, no transform) once its top reaches 93% of the viewport (the reference starts when the heading is about 882px from the top at 900px). The fade takes about 1.05s with a power4 ease-out.
// Reduced motion shows the block at once.
export function FadeInBlock({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || reducedMotion) return;
      gsap.fromTo(
        el,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 1.05,
          ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 93%", once: true },
        },
      );
    },
    { scope: ref, dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
