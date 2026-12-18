"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/animation/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { joinClasses } from "@/lib/join-classes";
import { Button } from "@/components/website/shared/Button/Button";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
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
  /** Desktop width of the CTA's label cell (1200px and up). Default 284px. The arrow cell stays 52px. */
  ctaCellWidth?: string;
  /** On load (measured on the reference): the photo settles from 130% to 100% scale, and the title and intro rise 80px,
   *  both on an expo ease-out of about 2.05 s starting after 0.38 s. The CTA does not move. Off by default. */
  entrance?: boolean;
  /** About only: a 36% black shade over the photo, as the reference darkens it. */
  shade?: boolean;
  /** About only: the five content-lane lines over the photo (white at 20%, as the reference). */
  gridLines?: boolean;
  /** About only: between 1024px and 1199px the band grows with the viewport (reference: 613px at 1100, 642px at 1199). */
  fluidBand?: boolean;
};

// Full-height photo band with the title, intro and CTA on the bottom edge (desktop) or from the top (below 1200px).
export function PageHero({
  titleId,
  title,
  intro,
  ctaLabel,
  ctaHref,
  image,
  titleTone = "display",
  titleFit,
  introWidth,
  ctaCellWidth,
  entrance = false,
  shade = false,
  gridLines = false,
  fluidBand = false,
}: PageHeroProps) {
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
    ...(ctaCellWidth ? { "--hero-cta-cell": ctaCellWidth } : {}),
  } as CSSProperties;

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!entrance || reduced || !root) return;
      const photo = root.querySelector("img");
      const heading = root.querySelector("h1");
      const lead = root.querySelector("p");
      gsap
        .timeline({ defaults: { duration: 2.05, ease: "expo.out" } })
        .fromTo(photo, { scale: 1.3 }, { scale: 1 }, 0.38)
        .fromTo([heading, lead], { y: 80 }, { y: 0 }, 0.38);
    },
    { scope: sectionRef, dependencies: [entrance, reduced], revertOnUpdate: true },
  );

  return (
    <section ref={sectionRef} className={joinClasses(styles.hero, entrance && styles.entrance, fluidBand && styles.fluid)} aria-labelledby={titleId} style={fitStyle}>
      <Image src={image} alt="" fill priority sizes="100vw" className={styles.image} />
      {shade ? <span aria-hidden="true" className={styles.shade} /> : null}
      {gridLines ? <ArchitecturalGrid variant="brand" /> : null}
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
