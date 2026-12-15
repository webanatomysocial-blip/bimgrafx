"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import styles from "./HomepageIntro.module.css";

// One timeline, in seconds. Provisional values: the reference recording is desktop only (docs/PUBLIC-MOTION-SPEC.md).
export const introTiming = {
  startScale: 1.5, // the wordmark starts larger, centred, then settles to the hero size
  linesAt: 0,
  linesDuration: 0.5,
  markInAt: 0.5,
  markInDuration: 1,
  moveAt: 1.5,
  moveDuration: 1,
  settleAt: 2.5,
  settleDuration: 1,
  retractAt: 3.5,
  retractDuration: 1,
  colourAt: 4.5,
  colourDuration: 0.5,
  ease: "power2.inOut",
} as const;

// Set only when the intro has finished. A client navigation back to the homepage then skips it.
// A hard refresh resets it, so the intro plays on every fresh load. Not set on the server.
let introFinished = false;

const LOCK_ATTRIBUTE = "data-intro-lock";

// Full-viewport white layer with the wordmark moving to the hero position, then the layer retracts upward.
// It is one GSAP timeline. The hero wordmark (data-intro-target) is measured at run time, so no coordinates are hard-coded.
// If the hero is missing, or the timeline overruns, the overlay is removed. A CSS fallback also hides it after 8 seconds.
export function HomepageIntro() {
  const [finished, setFinished] = useState(introFinished);
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const blackRef = useRef<HTMLImageElement>(null);
  const whiteRef = useRef<HTMLImageElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (finished) return;

      const layer = layerRef.current;
      const lines = linesRef.current;
      const mark = markRef.current;
      const black = blackRef.current;
      const white = whiteRef.current;
      const target = document.querySelector<HTMLElement>("[data-intro-target]");

      const run: { timeline?: gsap.core.Timeline; fallback?: number } = {};

      const endIntro = () => {
        run.timeline?.kill();
        window.clearTimeout(run.fallback);
        introFinished = true;
        document.documentElement.removeAttribute(LOCK_ATTRIBUTE);
        window.dispatchEvent(new Event("bgx:intro-end"));
        setFinished(true);
      };

      if (reduced || !target || !layer || !lines || !mark || !black || !white) {
        endIntro();
        return;
      }

      // Measure the hero wordmark at its final place. The page is at the top on a fresh load.
      const rect = target.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;
      const { startScale } = introTiming;
      const startX = (viewportWidth - rect.width * startScale) / 2;
      const startY = (viewportHeight - rect.height * startScale) / 2;

      gsap.set(mark, { width: rect.width, height: rect.height, x: startX, y: startY, scale: startScale, opacity: 0, transformOrigin: "0 0" });
      gsap.set(lines, { scaleY: 0, transformOrigin: "50% 0" });
      gsap.set(white, { opacity: 0 });
      gsap.set(black, { opacity: 1 });

      document.documentElement.setAttribute(LOCK_ATTRIBUTE, "");
      window.dispatchEvent(new Event("bgx:intro-start"));

      const t = introTiming;
      const timeline = gsap.timeline({ defaults: { ease: t.ease }, onComplete: endIntro });
      run.timeline = timeline;
      timeline
        // Stage 1: the lines draw in on the white layer.
        .to(lines, { scaleY: 1, duration: t.linesDuration }, t.linesAt)
        // Stage 2: the wordmark fades from grey to black at the centre.
        .to(mark, { opacity: 1, duration: t.markInDuration }, t.markInAt)
        // Stage 3: the wordmark moves horizontally to the hero content edge.
        .to(mark, { x: rect.left, duration: t.moveDuration }, t.moveAt)
        // Stage 4: it settles vertically into the hero position and reaches full size.
        .to(mark, { y: rect.top, scale: 1, duration: t.settleDuration }, t.settleAt)
        // Stage 5: the white layer, and its lines, retract upward and reveal the photo.
        .to(layer, { yPercent: -100, duration: t.retractDuration }, t.retractAt)
        // Stage 6: the aligned layers swap from black to white. Both sit at the same rect.
        .to(white, { opacity: 1, duration: t.colourDuration }, t.colourAt)
        .to(black, { opacity: 0, duration: t.colourDuration }, t.colourAt);

      // Bounded: if the timeline overruns for any reason, the overlay is still removed.
      run.fallback = window.setTimeout(endIntro, (timeline.duration() + 3) * 1000);

      return () => {
        run.timeline?.kill();
        window.clearTimeout(run.fallback);
        if (!introFinished) {
          // Unmounted or re-run before the end (React Strict Mode): unlock and let the next run start again.
          document.documentElement.removeAttribute(LOCK_ATTRIBUTE);
          window.dispatchEvent(new Event("bgx:intro-end"));
        }
      };
    },
    { scope: rootRef, dependencies: [finished, reduced] },
  );

  if (finished) return null;

  return (
    <div ref={rootRef} className={styles.root} role="presentation" aria-hidden="true">
      <div ref={layerRef} className={styles.layer}>
        <div ref={linesRef} className={styles.lines}>
          <ArchitecturalGrid variant="light" />
        </div>
      </div>
      <div ref={markRef} className={styles.mark}>
        <Image
          ref={blackRef}
          src="/assets/brand/bimgrafx-wordmark-black.png"
          alt=""
          width={2170}
          height={725}
          priority
          className={styles.markImage}
        />
        <Image
          ref={whiteRef}
          src="/assets/brand/bimgrafx-wordmark-white.png"
          alt=""
          width={2172}
          height={724}
          priority
          className={styles.markImage}
        />
      </div>
    </div>
  );
}
