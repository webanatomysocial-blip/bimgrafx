"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import styles from "./HomepageIntro.module.css";

// One timeline, in seconds, measured on the Framer reference (1440 px, per-frame geometry of the same layers).
// Source: visual-audit/homepage/desktop (see docs/FINAL-VISUAL-MOTION-AUDIT.md). Times are from navigation start.
export const introTiming = {
  linesAt: 0, // the architectural line rises from below the viewport to the top: 1600 px in 0.84 s
  linesDuration: 0.85,
  markInAt: 1.1, // the wordmark, centred, fades in and rises 200 px into place (1.09 s to 2.0 s)
  markInDuration: 0.9,
  moveAt: 2.9, // it glides, horizontally and vertically together, to the hero wordmark (2.9 s to 4.2 s)
  moveDuration: 1.3,
  retractAt: 4.0, // the photograph is revealed from the bottom edge as the white layer lifts (4.0 s to 4.75 s); the header appears with it
  retractDuration: 0.75,
  colourAt: 4.5, // the wordmark changes from black to white once it overlaps the photograph (4.5 s to 4.9 s)
  colourDuration: 0.4,
  copyAt: 1.2, // the hero description, client row and CTA fade in behind the layer and show after the reveal
  copyDuration: 0.8,
  ctaAt: 1.5,
  ctaDuration: 1.4,
  clientsAt: 1.6,
  clientsDuration: 1.4,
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

      // Start: the wordmark at the centre of the viewport, at its final size, 200 px lower (it rises into place).
      const startX = (viewportWidth - rect.width) / 2;
      const startY = (viewportHeight - rect.height) / 2;
      const copy = document.querySelector<HTMLElement>("[data-intro-copy]");
      const cta = document.querySelector<HTMLElement>("[data-intro-cta]");
      // The clients group is the logo track and the statistic figure: both fade in together.
      const clients = Array.from(document.querySelectorAll<HTMLElement>("[data-intro-clients]"));
      const hidden = [copy, cta, ...clients].filter((el): el is HTMLElement => el !== null);

      gsap.set(mark, { width: rect.width, height: rect.height, x: startX, y: startY + 200, opacity: 0, transformOrigin: "0 0" });
      gsap.set(lines, { scaleY: 0, transformOrigin: "50% 0" });
      gsap.set(white, { opacity: 0 });
      gsap.set(black, { opacity: 1 });
      gsap.set(hidden, { opacity: 0 });
      if (copy) gsap.set(copy, { y: 80 });

      document.documentElement.setAttribute(LOCK_ATTRIBUTE, "");
      window.dispatchEvent(new Event("bgx:intro-start"));

      const t = introTiming;
      const timeline = gsap.timeline({ defaults: { ease: t.ease }, onComplete: endIntro });
      run.timeline = timeline;
      timeline
        // Stage 1: the lines draw up across the white layer.
        .to(lines, { scaleY: 1, duration: t.linesDuration, ease: "power2.inOut" }, t.linesAt)
        // Stage 2: the wordmark fades in at the centre and rises into place.
        .to(mark, { opacity: 1, duration: t.markInDuration, ease: "power1.out" }, t.markInAt)
        .to(mark, { y: startY, duration: t.markInDuration, ease: "power2.out" }, t.markInAt)
        // Stage 3: the wordmark glides to the hero position, horizontally and vertically together.
        .to(mark, { x: rect.left, y: rect.top, duration: t.moveDuration, ease: "power2.out" }, t.moveAt)
        // Stage 4: the photograph is revealed as the white layer lifts upward.
        .to(layer, { yPercent: -100, duration: t.retractDuration, ease: "power2.inOut" }, t.retractAt)
        // Stage 5: the wordmark changes from black to white over the photograph.
        .to(white, { opacity: 1, duration: t.colourDuration, ease: "power1.inOut" }, t.colourAt)
        .to(black, { opacity: 0, duration: t.colourDuration, ease: "power1.inOut" }, t.colourAt)
        // Stage 6: the hero copy arrives: description, then CTA and client row.
        .to(copy, { opacity: 1, y: 0, duration: t.copyDuration, ease: "power2.out" }, t.copyAt)
        .to(cta, { opacity: 1, duration: t.ctaDuration, ease: "power1.out" }, t.ctaAt)
        .to(clients, { opacity: 1, duration: t.clientsDuration, ease: "power1.out" }, t.clientsAt);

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
