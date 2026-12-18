"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import type { AboutPerson } from "@/content/website";
import styles from "./AboutTeam.module.css";

// Approved motion (screen recording of the Framer page, 100 fps frames): each portrait is revealed from top to bottom.
// The photo stays at its final size and crop; only the visible area grows downward, over about 0.55s. The name, role
// and location then fade up 8px after the photo has finished. Each portrait triggers on its own when it reaches 85% of
// the viewport, so the four photos start together. Reduced motion shows everything at once.
const PHOTO_DURATION = 0.55;
const CAPTION_DELAY = 0.5;
const CAPTION_DURATION = 0.4;
const CAPTION_RISE = 8;

export function LeaderGrid({ people }: { people: AboutPerson[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      const list = listRef.current;
      if (!list || reducedMotion) return;
      const items = Array.from(list.children) as HTMLElement[];
      items.forEach((item) => {
        const photo = item.querySelector<HTMLElement>("[data-leader-photo]");
        const caption = item.querySelector<HTMLElement>("[data-leader-caption]");
        const trigger = { trigger: item, start: "top 85%", once: true };
        if (photo) {
          gsap.fromTo(
            photo,
            { clipPath: "inset(0px 0px 100% 0px)" },
            { clipPath: "inset(0px 0px 0% 0px)", duration: PHOTO_DURATION, ease: "power1.inOut", scrollTrigger: trigger },
          );
        }
        if (caption) {
          gsap.fromTo(
            caption,
            { opacity: 0, y: CAPTION_RISE },
            {
              opacity: 1,
              y: 0,
              duration: CAPTION_DURATION,
              ease: "power2.out",
              delay: CAPTION_DELAY,
              scrollTrigger: trigger,
            },
          );
        }
      });
    },
    { scope: listRef, dependencies: [reducedMotion, people], revertOnUpdate: true },
  );

  return (
    <ul ref={listRef} className={styles.leaderGrid}>
      {people.map((person) => (
        <li key={person.name} className={styles.leader}>
          {person.profileSlug ? (
            <Link href={`/team/${person.profileSlug}`} className={styles.leaderLink}>
              <LeaderBody person={person} />
            </Link>
          ) : (
            <LeaderBody person={person} />
          )}
        </li>
      ))}
    </ul>
  );
}

// Photo and caption. The reveal targets (data-leader-photo, data-leader-caption) sit inside, so a link wrapper changes nothing.
function LeaderBody({ person }: { person: AboutPerson }) {
  return (
    <>
      <div className={styles.leaderPhoto} data-leader-photo>
        <Image src={person.image} alt={person.name} fill sizes="324px" className={styles.photo} />
      </div>
      <div className={styles.leaderInfo} data-leader-caption>
        <p className={styles.name}>{person.name}</p>
        <p className={styles.role}>{person.role}</p>
        {person.location ? <p className={`${styles.role} ${styles.location}`}>{person.location}</p> : null}
      </div>
    </>
  );
}
