"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

// Lenis runs on GSAP's ticker so there is one animation loop. Mounted only in the public layout,
// so it never touches the admin. Elements with data-lenis-prevent keep native scrolling (for example the mobile menu).
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenisRef.current = lenis;
    // The homepage intro may already be running (it starts before this effect in a fresh load).
    if (document.documentElement.hasAttribute("data-intro-lock")) lenis.stop();
    const onScroll = () => ScrollTrigger.update();
    const unsubscribe = lenis.on("scroll", onScroll);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      unsubscribe();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  // The homepage intro stops and restarts scrolling. The footer's back-to-top scrolls through this instance.
  // Without Lenis (reduced motion) it falls back to a native jump.
  useEffect(() => {
    const stop = () => lenisRef.current?.stop();
    const start = () => lenisRef.current?.start();
    const toTop = () => {
      if (lenisRef.current) lenisRef.current.scrollTo(0);
      else window.scrollTo({ top: 0 });
    };
    window.addEventListener("bgx:intro-start", stop);
    window.addEventListener("bgx:intro-end", start);
    // The page curtain pauses scrolling while it covers the page, like the intro does.
    window.addEventListener("bgx:transition-start", stop);
    window.addEventListener("bgx:transition-end", start);
    window.addEventListener("bgx:scroll-top", toTop);
    return () => {
      window.removeEventListener("bgx:intro-start", stop);
      window.removeEventListener("bgx:intro-end", start);
      window.removeEventListener("bgx:transition-start", stop);
      window.removeEventListener("bgx:transition-end", start);
      window.removeEventListener("bgx:scroll-top", toTop);
    };
  }, []);

  // On a new page, start at the top. Hash links are left to the browser.
  useEffect(() => {
    if (window.location.hash) return;
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  return <>{children}</>;
}
