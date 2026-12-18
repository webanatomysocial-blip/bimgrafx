"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { joinClasses } from "@/lib/join-classes";
import { Button } from "@/components/website/shared/Button/Button";
import styles from "./PageHero.module.css";

type PageHeroProps = {
  /** id of the h1, so the section can be labelled by it. */
  titleId: string;
  title: string;
  intro: string;
  ctaLabel: string;
  ctaHref: string;
  /** Local path under public/. Shown as supplied: no overlay, no architectural grid over the photo. */
  image: string;
  /** insights: the larger, bolder title of the Insights hero (180px at 1440px). */
  titleTone?: "display" | "insights";
  /** Desktop (1200px and up) title size, tracking and line box for pages whose reference title is fitted to the copy width. */
  titleFit?: { fontSize: string; letterSpacing: string; lineHeight: string; offsetTop?: string };
  /** Desktop intro width (1200px and up). Default 680px. */
  introWidth?: string;
  /** On load: the photo fades in, the title and intro rise 20px, and the CTA fades in (about 0.9 s). Off by default. */
  entrance?: boolean;
};

// Full-height photo band with the title, intro and CTA on the bottom edge (desktop) or from the top (below 1200px).
export function PageHero({ titleId, title, intro, ctaLabel, ctaHref, image, titleTone = "display", titleFit, introWidth, entrance = false }: PageHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const fitStyle = {
    ...(titleFit
      ? {
          "--hero-title-size": titleFit.fontSize,
          "--hero-title-tracking": titleFit.letterSpacing,
          "--hero-title-line": titleFit.lineHeight,
          "--hero-title-offset": titleFit.offsetTop ?? "0px",
        }
      : {}),
    ...(introWidth ? { "--hero-intro-width": introWidth } : {}),
  } as CSSProperties;

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!entrance || reduced || !root) return;
      const photo = root.querySelector("img");
      const heading = root.querySelector("h1");
      const lead = root.querySelector("p");
      const cta = root.querySelector(`.${styles.cta}`);
      gsap
        .timeline({ defaults: { ease: "power2.out" } })
        .fromTo(photo, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0)
        .fromTo([heading, lead], { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.1 }, 0.1)
        .fromTo(cta, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.3);
    },
    { scope: sectionRef, dependencies: [entrance, reduced] },
  );

  return (
    <section ref={sectionRef} className={styles.hero} aria-labelledby={titleId} style={fitStyle}>
      <Image src={image} alt="" fill priority sizes="100vw" className={styles.image} />
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 id={titleId} className={joinClasses(styles.title, titleTone === "insights" && styles.insights)} style={fitStyle}>
            {title}
          </h1>
          <p className={styles.intro}>{intro}</p>
        </div>
        <Button href={ctaHref} className={styles.cta}>
          {ctaLabel}
        </Button>
      </div>
    </section>
  );
}
