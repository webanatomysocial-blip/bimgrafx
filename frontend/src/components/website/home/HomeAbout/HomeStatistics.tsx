"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import type { HomeStatistic } from "@/content/website";
import styles from "./HomeAbout.module.css";

// Count-up: each figure counts from 0 to its value once, when its tile first enters the viewport (1.2 s, ease-out).
// The server renders the final value, so the text is correct before scripts run and with reduced motion.
const COUNT_DURATION_MS = 1200;

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const tile = el?.closest("li");
    if (!el || !tile) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        el.textContent = "0";
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / COUNT_DURATION_MS);
          el.textContent = String(Math.round(to * (1 - Math.pow(1 - progress, 3))));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    observer.observe(tile);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = String(to);
    };
  }, [to]);

  return <span ref={ref}>{to}</span>;
}

export function HomeStatistics({ items }: { items: readonly HomeStatistic[] }) {
  return (
    <ul className={styles.stats}>
      {items.map((item) => (
        <li key={item.id} className={styles.tile}>
          <Image src={item.asset} alt="" fill sizes="(max-width: 1199px) 100vw, (max-width: 1919px) 340px, 460px" className={styles.tileImage} />
          {item.value === null ? null : (
            <span className={styles.value}>
              <span className={styles.number}>
                <CountUp to={item.value} />
              </span>
              <span className={styles.plus}>{item.suffix.trim()}</span>
            </span>
          )}
          <p className={styles.tileLabel}>{item.label}</p>
        </li>
      ))}
    </ul>
  );
}
