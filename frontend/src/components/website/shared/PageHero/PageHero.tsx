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
  /** Below 1200px: extra top inset of the text block per width band (320-429, 430-599, 600-768, 769-1199px). Default 0. */
  insetTop?: { phone?: string; small: string; tablet: string; laptop: string };
  /** Below 1200px: space between the title and the intro (default 24px). */
  introGap?: string;
  /** Desktop width of the CTA's label cell (1200px and up). Default 284px. The arrow cell stays 52px. */
  ctaCellWidth?: string;
  /** Reference (measured): the photo moves down the page at 0.4 of the scroll distance and is clipped by the hero. Off by default. */
  imageParallax?: boolean;
  /** footer: the white CTA (white cells, #0a0a0a label), as the Services reference. Default: the light grey cells. */
  ctaTone?: "default" | "footer";
  // Below 1200px the CTA spans the content width (Services). Other heroes keep their fixed label cell.
  ctaFluid?: boolean;
  /** On load (measured on the reference): the photo settles from 130% to 100% scale, and the title and intro rise 80px,
   *  both on an expo ease-out of about 2.05 s starting after 0.38 s. The CTA does not move. Off by default. */
  entrance?: boolean;
  /** Seconds before the entrance starts. Default 0.38 (About). Services starts earlier, as its reference does. */
  entranceDelay?: number;
  /** About only: a 36% black shade over the photo, as the reference darkens it. */
  shade?: boolean;
  /** flat: one 36% shade. gradient: 12% at the top to 36% at the bottom (Services, measured on the reference). */
  shadeTone?: "flat" | "gradient";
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
  insetTop,
  introGap,
  ctaCellWidth,
  ctaTone = "default",
  ctaFluid = false,
  imageParallax = false,
  entrance = false,
  entranceDelay = 0.38,
  shade = false,
  shadeTone = "flat",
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
    ...(insetTop ? { "--hero-inset-phone": insetTop.phone ?? "0px", "--hero-inset-small": insetTop.small, "--hero-inset-tablet": insetTop.tablet, "--hero-inset-laptop": insetTop.laptop } : {}),
    ...(introGap ? { "--hero-intro-gap": introGap } : {}),
    ...(ctaCellWidth ? { "--hero-cta-cell": ctaCellWidth } : {}),
    // The footer tone reads its label width from --cta-label-width (default 224px); the hero keeps its own cell width.
    ...(ctaCellWidth && ctaTone === "footer" ? { "--cta-label-width": ctaCellWidth } : {}),
  } as CSSProperties;

  useGSAP(
    () => {
      const root = sectionRef.current;
      const photo = root?.querySelector("img");
      if (!imageParallax || reduced || !root || !photo) return;
      // Scroll 0 to the hero's height (900px at 1440) moves the photo 0.4 x that distance; it stays covered at the top.
      gsap.fromTo(photo, { y: 0 }, { y: () => root.offsetHeight * 0.4, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true } });
    },
    { scope: sectionRef, dependencies: [imageParallax, reduced] },
  );

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!entrance || reduced || !root) return;
      const photo = root.querySelector("img");
      const heading = root.querySelector("h1");
      const lead = root.querySelector("p");
      gsap
        .timeline({ defaults: { duration: 2.05, ease: "expo.out" } })
        .fromTo(photo, { scale: 1.3 }, { scale: 1 }, entranceDelay)
        .fromTo([heading, lead], { y: 80 }, { y: 0 }, entranceDelay);
    },
    { scope: sectionRef, dependencies: [entrance, entranceDelay, reduced], revertOnUpdate: true },
  );

  return (
    <section ref={sectionRef} className={joinClasses(styles.hero, entrance && styles.entrance, fluidBand && styles.fluid)} aria-labelledby={titleId} style={fitStyle}>
      <Image src={image} alt="" fill priority sizes="100vw" className={styles.image} />
      {shade ? <span aria-hidden="true" className={joinClasses(styles.shade, shadeTone === "gradient" && styles.shadeGradient)} /> : null}
      {gridLines ? <ArchitecturalGrid variant="brand" /> : null}
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 id={titleId} className={joinClasses(styles.title, titleTone === "insights" && styles.insights)} style={fitStyle}>
            {title}
          </h1>
          <p className={styles.intro}>{intro}</p>
        </div>
        <Button href={ctaHref} tone={ctaTone === "footer" ? "footer" : "default"} className={joinClasses(styles.cta, ctaFluid && styles.ctaFluid)}>
          {ctaLabel}
        </Button>
      </div>
    </section>
  );
}
