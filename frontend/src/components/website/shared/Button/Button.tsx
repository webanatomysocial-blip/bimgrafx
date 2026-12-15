import Link from "next/link";
import type { ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import styles from "./Button.module.css";

type ButtonProps = {
  /** When set, renders a link. Otherwise renders a button of type "button". */
  href?: string;
  variant?: "light" | "dark" | "outline";
  /** Shows the square arrow block on the right, as in the reference CTA. */
  arrow?: boolean;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
};

function Arrow() {
  return (
    <svg className={styles.arrowIcon} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function Button({ href, variant = "light", arrow = false, onClick, className, children }: ButtonProps) {
  const classes = joinClasses("type-button", styles.button, styles[variant], arrow && styles.withArrow, className);
  const content = (
    <>
      <span className={styles.label}>{children}</span>
      {arrow ? (
        <span className={styles.arrow}>
          <Arrow />
        </span>
      ) : null}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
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
