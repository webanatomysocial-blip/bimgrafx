import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import { isUnbuiltRoute } from "@/lib/website/routes";
import styles from "./Button.module.css";

// The one button style in the reference: a light block with the label and a square arrow.
type ButtonProps = {
  /** When set, renders a link. Otherwise renders a button of type "button". Copy uses null for an unknown target. */
  href?: string | null;
  /** Shows the square arrow block, as in the reference CTA. */
  arrow?: boolean;
  /** footer: the white block of the reference footer CTA (fixed label cell). inverse: a plain link on a dark section (white ink). */
  tone?: "default" | "footer" | "inverse";
  /** filled: the light block (reference "Start a Project"). link: plain text with an arrow (reference "More about us"). */
  variant?: "filled" | "link";
  onClick?: () => void;
  className?: string;
  children: ReactNode;
};

export function Button({ href, arrow = true, tone = "default", variant = "filled", onClick, className, children }: ButtonProps) {
  const classes = joinClasses("type-button", styles.button, variant === "link" && styles.link, tone === "footer" && styles.footer, tone === "inverse" && styles.inverse, className);
  const split = variant !== "link";
  const arrowSrc = variant !== "link" ? "/assets/icons/cta-arrow.svg" : tone === "inverse" ? "/assets/icons/cta-arrow-light.svg" : "/assets/icons/cta-arrow-text.svg";
  // Filled CTA: two identical boxes per cell (see Button.module.css). The second copy is hidden from assistive technology.
  const arrowImage = (
    <Image src={arrowSrc} alt="" width={variant === "link" ? 18 : 20} height={variant === "link" ? 18 : 20} unoptimized className={styles.arrowIcon} />
  );
  const content = split ? (
    <>
      <span className={styles.label}>
        <span className={styles.track}>
          <span className={styles.box}>
            <span className={styles.face}>{children}</span>
          </span>
          <span className={styles.box} aria-hidden="true">
            <span className={styles.face}>{children}</span>
          </span>
        </span>
      </span>
      {arrow ? (
        <span className={styles.arrow}>
          <span className={styles.arrowTrack}>
            {/* Original reference vector (sprite symbol 2047441354), stroke #222a35. Both boxes are identical. */}
            <span className={styles.arrowBox} aria-hidden="true">{arrowImage}</span>
            <span className={styles.arrowBox} aria-hidden="true">{arrowImage}</span>
          </span>
        </span>
      ) : null}
    </>
  ) : (
    <>
      <span className={styles.label}>
        <span className={styles.face}>{children}</span>
      </span>
      {arrow ? (
        <span className={styles.arrow} aria-hidden="true">
          {/* Plain link: stroke #0a0a0a (cta-arrow-text.svg), or white on dark (cta-arrow-light.svg). */}
          {arrowImage}
        </span>
      ) : null}
    </>
  );

  // A planned page has no route yet. It keeps its look, but it is not clickable, so it cannot lead to a 404.
  if (href && isUnbuiltRoute(href)) {
    return (
      <span className={classes} aria-disabled="true">
        {content}
      </span>
    );
  }
  if (href) {
    return (
      <Link href={href} prefetch={false} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={classes}>
      {content}
    </button>
  );
}
