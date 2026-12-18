"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import styles from "./HeroIntro.module.css";

// The hero's own entrance. It covers only the hero (absolute, inset 0), not the page, and runs once per fresh load.
// Times are seconds from the start. Total about 2.2 s.
export const heroIntroTiming = {
  markInAt: 0, // the black wordmark fades in at the centre
  markInDuration: 0.45,
  glideAt: 0.45, // it glides from the centre to its left-aligned hero position
  glideDuration: 0.55,
  wipeAt: 1.0, // the white layer wipes upward while the wordmark turns from black to white
  wipeDuration: 0.6,
  revealAt: 1.8, // the navbar, subtitle and client row fade in
  revealDuration: 0.4,
  ease: "power2.inOut",
} as const;

const DONE_ATTRIBUTE = "data-intro-done";
const LOCK_ATTRIBUTE = "data-intro-lock";

// The navbar is hidden until this is set on <html>. The rule lives in this component, so it only applies on the homepage.
// The fallback reveals the navbar after 8 seconds even if JavaScript never runs.
const navbarRule = `
html:not([${DONE_ATTRIBUTE}]) [data-site-header] {
  opacity: 0;
  animation: bgx-navbar-fallback 0s linear 8s forwards;
}
@keyframes bgx-navbar-fallback { to { opacity: 1; } }
[data-site-header] { transition: opacity 400ms ease-out; }
`;

// Set once the intro has finished (or was skipped). A client navigation back to the homepage then skips it.
let introFinished = false;

function markNavbarReady() {
  document.documentElement.setAttribute(DONE_ATTRIBUTE, "");
}

export function HeroIntro() {
  const [finished, setFinished] = useState(introFinished);
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const blackRef = useRef<HTMLImageElement>(null);
  const whiteRef = useRef<HTMLImageElement>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (finished) return;

      const hero = rootRef.current?.parentElement;
      const layer = layerRef.current;
      const mark = markRef.current;
      const black = blackRef.current;
      const white = whiteRef.current;
      const target = hero?.querySelector<HTMLElement>("[data-intro-target]");

      const run: { timeline?: gsap.core.Timeline; fallback?: number } = {};

      const endIntro = () => {
        run.timeline?.kill();
        window.clearTimeout(run.fallback);
        introFinished = true;
        markNavbarReady();
        document.documentElement.removeAttribute(LOCK_ATTRIBUTE);
        window.dispatchEvent(new Event("bgx:intro-end"));
        setFinished(true);
      };

      if (reduced || !hero || !target || !layer || !mark || !black || !white) {
        endIntro();
        return;
      }

      // Geometry relative to the hero, measured at run time. The hero is at the top of the page on a fresh load.
      const heroRect = hero.getBoundingClientRect();
      const rect = target.getBoundingClientRect();
      const finalX = rect.left - heroRect.left;
      const finalY = rect.top - heroRect.top;
      const startX = (heroRect.width - rect.width) / 2;
      const startY = (heroRect.height - rect.height) / 2;

      const copy = hero.querySelector<HTMLElement>("[data-intro-copy]");
      const cta = hero.querySelector<HTMLElement>("[data-intro-cta]");
      const clients = Array.from(hero.querySelectorAll<HTMLElement>("[data-intro-clients]"));
      const hidden = [copy, cta, ...clients].filter((el): el is HTMLElement => el !== null);

      gsap.set(mark, { width: rect.width, height: rect.height, x: startX, y: startY, opacity: 0 });
      gsap.set(white, { opacity: 0 });
      gsap.set(black, { opacity: 1 });
      gsap.set(hidden, { opacity: 0 });
      if (copy) gsap.set(copy, { y: 24 });

      document.documentElement.setAttribute(LOCK_ATTRIBUTE, "");
      window.dispatchEvent(new Event("bgx:intro-start"));

      const t = heroIntroTiming;
      const timeline = gsap.timeline({ defaults: { ease: t.ease }, onComplete: endIntro });
      run.timeline = timeline;
      timeline
        .to(mark, { opacity: 1, duration: t.markInDuration, ease: "power1.out" }, t.markInAt)
        .to(mark, { x: finalX, y: finalY, duration: t.glideDuration }, t.glideAt)
        .to(layer, { yPercent: -100, duration: t.wipeDuration }, t.wipeAt)
        .to(white, { opacity: 1, duration: t.wipeDuration, ease: "power1.inOut" }, t.wipeAt)
        .to(black, { opacity: 0, duration: t.wipeDuration, ease: "power1.inOut" }, t.wipeAt)
        .call(markNavbarReady, undefined, t.revealAt)
        .to(hidden, { opacity: 1, duration: t.revealDuration, ease: "power1.out" }, t.revealAt);
      if (copy) timeline.to(copy, { y: 0, duration: t.revealDuration, ease: "power2.out" }, t.revealAt);

      // Bounded: if the timeline overruns for any reason, the overlay is still removed.
      run.fallback = window.setTimeout(endIntro, (timeline.duration() + 3) * 1000);

      return () => {
        run.timeline?.kill();
        window.clearTimeout(run.fallback);
        // Left before the end (route change or React Strict Mode): show the navbar and unlock. The next run plays again.
        if (!introFinished) {
          markNavbarReady();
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
      <style>{navbarRule}</style>
      <div ref={layerRef} className={styles.layer}>
        <ArchitecturalGrid variant="light" />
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
