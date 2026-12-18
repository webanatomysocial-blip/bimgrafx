"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { officePreview } from "@/content/website";
import styles from "./OfficePreview.module.css";

// A photo that opens from a centred window to full width as the visitor scrolls past it (scroll-linked clip-path, measured on the reference).
// Reference (measured): the clip runs for 296px of scroll, from 2904 to 3200 at 1440px, on a power3 in-out curve.
export function OfficePreview() {
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      const stage = stageRef.current;
      const media = stage?.querySelector<HTMLElement>("[data-office-media]");
      const tag = stage?.querySelector<HTMLElement>("[data-office-tag]");
      if (!stage || !media || !tag) return;
      if (reduced) {
        gsap.set(media, { clipPath: "inset(0px 0% 0px 0%)" });
        gsap.set(tag, { autoAlpha: 0 });
        return;
      }
      gsap
        .timeline({ scrollTrigger: { trigger: stage, start: "top top", end: "+=296", scrub: true } })
        .fromTo(media, { clipPath: "inset(230px 26.7265% 230px 26.7265%)" }, { clipPath: "inset(0px 0% 0px 0%)", ease: "power3.inOut", duration: 1 }, 0)
        .fromTo(tag, { autoAlpha: 1 }, { autoAlpha: 0, ease: "none", duration: 0.25 }, 0);
    },
    { scope: stageRef, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div ref={stageRef} className={styles.stage}>
      <div className={styles.media} data-office-media>
        {/* The frame is the fill parent: next/image warns when its direct parent is the sticky element. */}
        <div className={styles.frame}>
          <Image src={officePreview.image} alt="" fill sizes="100vw" className={styles.image} />
        </div>
        <p className={styles.tag} data-office-tag>
          <span className={styles.dot} aria-hidden="true" />
          — {officePreview.tag}
        </p>
      </div>
    </div>
  );
}
