"use client";

import Image from "next/image";
import { useRef } from "react";
import { Container } from "@/components/website/shared/Container/Container";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { journeyTimeline } from "@/content/website";
import styles from "./AboutTimeline.module.css";

const CARD_STEP = 364; // 352px card + 12px gap, measured on the reference

// Dark band with a horizontal row of milestone cards. The arrows step one card at a time (native scroll, no loop).
export function AboutTimeline() {
  const trackRef = useRef<HTMLUListElement>(null);
  const reduced = usePrefersReducedMotion();

  function step(direction: 1 | -1) {
    trackRef.current?.scrollBy({ left: direction * CARD_STEP, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <section className={styles.section} aria-labelledby="about-journey-title">
      <Container variant="wide" className={styles.inner}>
        <div className={styles.header}>
          <h2 id="about-journey-title" className={styles.title}>
            {journeyTimeline.title}
          </h2>
          <div className={styles.controls}>
            <button type="button" className={styles.arrow} onClick={() => step(-1)} aria-label="Previous milestone">
              <Image src="/assets/about/timeline/arrow-prev.webp" alt="" width={40} height={40} className={styles.arrowImage} />
            </button>
            <button type="button" className={styles.arrow} onClick={() => step(1)} aria-label="Next milestone">
              <Image src="/assets/about/timeline/arrow-next.webp" alt="" width={40} height={40} className={styles.arrowImage} />
            </button>
          </div>
        </div>
      </Container>
      <ul ref={trackRef} className={styles.track}>
        {journeyTimeline.items.map((item) => (
          <li key={item.title} className={styles.card}>
            <div className={styles.media}>
              <Image src={item.image} alt="" fill sizes="288px" className={styles.image} />
            </div>
            <p className={styles.year}>{item.year}</p>
            <h3 className={styles.cardTitle}>{item.title}</h3>
            <p className={styles.cardBody}>{item.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
