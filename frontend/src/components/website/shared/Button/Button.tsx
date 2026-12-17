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
  /** footer: the white block of the reference footer CTA (fixed label cell). */
  tone?: "default" | "footer";
  onClick?: () => void;
  className?: string;
  children: ReactNode;
};

export function Button({ href, arrow = true, tone = "default", onClick, className, children }: ButtonProps) {
  const classes = joinClasses("type-button", styles.button, tone === "footer" && styles.footer, className);
  const content = (
    <>
      {/* Hover and focus roll the label up; the copy is identical and aria-hidden, so the name is read once. */}
      <span className={styles.label}>
        <span className={styles.face}>{children}</span>
        <span className={styles.copy} aria-hidden="true">
          {children}
        </span>
      </span>
      {arrow ? (
        <span className={styles.arrow} aria-hidden="true">
          {/* Original reference vector (sprite symbol 2047441354), stroke #222a35. */}
          <Image src="/assets/icons/cta-arrow.svg" alt="" width={18} height={18} unoptimized className={styles.arrowIcon} />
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
