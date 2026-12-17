"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { HomeStatistic } from "@/content/website";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import styles from "./HomeAbout.module.css";

// Counters count up once, when the tile first enters the viewport. The server renders the final figures, so a visitor
// who never reaches the section (or has reduced motion on) reads the same numbers.
const DURATION_MS = 1400;

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function Counter({ value, suffix, animate }: { value: number; suffix: string; animate: boolean }) {
  const [shown, setShown] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  // Before the first paint, a tile below the fold starts at zero (no flash of the final figure).
  useLayoutEffect(() => {
    if (!animate) return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.top >= window.innerHeight) setShown(0);
  }, [animate]);

  useEffect(() => {
    const node = ref.current;
    if (!animate || !node || started.current) return;

    const run = () => {
      started.current = true;
      const begin = performance.now();
      let frame = 0;
      const tick = (now: number) => {
        const t = Math.min(1, (now - begin) / DURATION_MS);
        setShown(Math.round(value * easeOutCubic(t)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    };

    let cancel: (() => void) | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !started.current) {
          observer.disconnect();
          cancel = run();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancel?.();
    };
  }, [animate, value]);

  // With animation off (reduced motion) the final figure always shows, whatever state the count-up left behind.
  return (
    <span ref={ref} className={styles.value}>
      <span className={styles.number}>{animate ? shown : value}</span>
      <span className={styles.plus}>{suffix.trim()}</span>
    </span>
  );
}

export function HomeStatistics({ items }: { items: readonly HomeStatistic[] }) {
  const reduced = usePrefersReducedMotion();
  return (
    <ul className={styles.stats}>
      {items.map((item) => (
        <li key={item.id} className={styles.tile}>
          <Image src={item.asset} alt="" fill sizes="(max-width: 1199px) 100vw, (max-width: 1919px) 340px, 460px" className={styles.tileImage} />
          {item.value === null ? null : <Counter value={item.value} suffix={item.suffix} animate={!reduced} />}
          <p className={styles.tileLabel}>{item.label}</p>
        </li>
      ))}
    </ul>
  );
}
