"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import type { AboutPerson } from "@/content/website";
import styles from "./AboutTeam.module.css";

// Reference (measured at 1440): each card rises 18px and fades in over 0.4s when its row reaches the bottom of the
// viewport (card top 25px above the bottom edge). Cards in a row start about 55ms apart, left to right. Plays once.
const RISE_PX = 18;
const DURATION = 0.4;
const COLUMN_STAGGER = 0.055;

export function TeamCardGrid({ people }: { people: AboutPerson[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      const list = listRef.current;
      if (!list || reducedMotion) return;
      const cards = Array.from(list.children) as HTMLElement[];
      // Column index from each card's left edge, so the stagger follows the grid at every breakpoint.
      const lefts = [...new Set(cards.map((card) => card.offsetLeft))].sort((a, b) => a - b);
      cards.forEach((card) => {
        const column = lefts.indexOf(card.offsetLeft);
        gsap.fromTo(
          card,
          { opacity: 0, y: RISE_PX },
          {
            opacity: 1,
            y: 0,
            duration: DURATION,
            ease: "power3.out",
            delay: column * COLUMN_STAGGER,
            scrollTrigger: { trigger: card, start: "top bottom-=25", once: true },
          },
        );
      });
    },
    { scope: listRef, dependencies: [reducedMotion, people], revertOnUpdate: true },
  );

  return (
    <ul ref={listRef} className={styles.grid}>
      {people.map((person) => (
        <li key={person.name} className={styles.card}>
          {person.linkedin ? (
            <a
              href={person.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.linkedin}
              aria-label={`${person.name} on LinkedIn`}
            >
              <span className={styles.glyph} aria-hidden="true" />
            </a>
          ) : (
            <span className={styles.linkedin} aria-hidden="true">
              <span className={styles.glyph} />
            </span>
          )}
          <div className={styles.cardPhoto}>
            <Image src={person.image} alt={person.name} fill sizes="88px" className={styles.photo} />
          </div>
          <div className={styles.cardText}>
            <p className={styles.cardName}>{person.name}</p>
            <p className={styles.cardRole}>{person.role}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
