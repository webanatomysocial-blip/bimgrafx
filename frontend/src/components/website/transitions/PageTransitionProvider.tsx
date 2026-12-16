"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import styles from "./PageTransition.module.css";

// Proposed curtain (not a verified Framer interaction: the reference changes page with no overlay).
// Timings in ms. The CSS reads them from the overlay's custom properties, so this is the one place to change them.
export const transitionTiming = {
  cover: 350,
  reveal: 450,
  // If the destination has not committed by then, the curtain lifts anyway, so a failed route cannot block the page.
  recovery: 8000,
};

type Phase = "idle" | "covering" | "revealing";

/**
 * Decides whether a click is an internal page change the curtain should cover. Returns the destination, or null
 * when the browser should handle the click (new tab, download, modifier key, external or mail/phone link, same page).
 */
export function transitionTarget(event: MouseEvent, anchor: HTMLAnchorElement, current: URL): URL | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.hasAttribute("download") || anchor.hasAttribute("data-no-transition")) return null;
  const url = new URL(anchor.href);
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.origin !== current.origin) return null;
  if (url.pathname === current.pathname) return null; // same page or hash only
  return url;
}

// Covers the page, navigates with the App Router while covered, then lifts the curtain once the new route has rendered.
// One listener on the document. Links keep their normal href, so the browser and Next.js still handle everything else.
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const busy = useRef(false);
  const pushed = useRef(false);
  const timers = useRef<number[]>([]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const clearTimers = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  }, []);
  const finish = useCallback(() => {
    clearTimers();
    busy.current = false;
    pushed.current = false;
    setPhase("idle");
    window.dispatchEvent(new Event("bgx:transition-end"));
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [clearTimers]);
  const reveal = useCallback(() => {
    if (!busy.current) return;
    clearTimers();
    // The destination is on screen: a click during the reveal may start the next transition.
    busy.current = false;
    setPhase("revealing");
    later(finish, transitionTiming.reveal);
  }, [clearTimers, later, finish]);

  // The destination has committed: the pathname changed after the push.
  useEffect(() => {
    if (pushed.current) reveal();
  }, [pathname, reveal]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const url = transitionTarget(event, anchor, new URL(window.location.href));
      if (!url) return;
      event.preventDefault();
      if (busy.current) return; // a second click while covering does nothing
      // Reduced motion still navigates inside the app (no full reload), just without the curtain.
      if (reduced) {
        router.push(url.pathname + url.search);
        return;
      }
      clearTimers(); // cancels a pending reveal from an earlier transition
      pushed.current = false;
      busy.current = true;
      window.dispatchEvent(new Event("bgx:transition-start"));
      setPhase("covering");
      later(() => {
        pushed.current = true;
        router.push(url.pathname + url.search);
        later(() => {
          if (pushed.current) reveal();
        }, transitionTiming.recovery);
      }, transitionTiming.cover);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
  }, [reduced, router, later, clearTimers, reveal]);

  const style = {
    "--bgx-transition-cover": `${transitionTiming.cover}ms`,
    "--bgx-transition-reveal": `${transitionTiming.reveal}ms`,
  } as CSSProperties;

  return (
    <>
      {children}
      <div className={styles.curtain} data-page-transition="" data-phase={phase} style={style} aria-hidden="true" />
    </>
  );
}
