"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/animation/gsap";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import styles from "./HomeFeaturedProjects.module.css";

// The reference frame: the photo opens from a centred window (about 670 x 439 px on a 1440 x 900 page) to full bleed.
// The window is inset 25.58% top and bottom of the photo height and 26.73% of its width on each side.
const WINDOW = "inset(25.58% 26.73% 25.58% 26.73%)";
const FULL = "inset(0% 0% 0% 0%)";

// The stage sticks and the photo opens across the scroll distance, eased with power2.inOut (a cubic in GSAP's naming;
// power3 is quartic and runs ahead early and behind late). Desktop (1200px and up) pins for 1500 px of scroll and below
// 1200px for 900 px (CSS). This matches the reference's measured progress (0.28 at 41% of the pin, 0.87 at 68%, and 0.148
// at 500 px of scroll on the 1440 page). Reduced motion shows the full photo. The matchMedia context reverts on a breakpoint
// or motion change and on unmount, which removes the ScrollTrigger and the inline clip-path.
export function ProjectReveal({ src, alt, tag }: { src: string; alt: string; tag: string }) {
  const wrap = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapNode = wrap.current;
    const frameNode = frame.current;
    if (!wrapNode || !frameNode) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const tween = gsap.fromTo(frameNode, { clipPath: WINDOW }, { clipPath: FULL, ease: "power2.inOut", duration: 1 });
      ScrollTrigger.create({
        trigger: wrapNode,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        animation: tween,
      });
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={wrap} className={styles.reveal} aria-label={tag || alt}>
      {/* First in the DOM so the photo paints above the lines. The reference shows the lines on the white around the photo. */}
      <ArchitecturalGrid variant="light" />
      <div className={styles.stage}>
        <div ref={frame} className={styles.frame}>
          <Image src={src} alt={alt} fill sizes="100vw" className={styles.frameImage} />
        </div>
        {tag ? <p className={styles.tag}>— {tag}</p> : null}
      </div>
    </section>
  );
}
