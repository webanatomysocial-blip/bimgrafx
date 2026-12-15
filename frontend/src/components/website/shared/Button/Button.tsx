import Link from "next/link";
import type { ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import styles from "./Button.module.css";

// The one button style in the reference: a light block with the label and a square arrow. Not yet used by a global component.
type ButtonProps = {
  /** When set, renders a link. Otherwise renders a button of type "button". */
  href?: string;
  /** Shows the square arrow block, as in the reference CTA. */
  arrow?: boolean;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
};

export function Button({ href, arrow = true, onClick, className, children }: ButtonProps) {
  const classes = joinClasses("type-button", styles.button, className);
  const content = (
    <>
      <span className={styles.label}>{children}</span>
      {arrow ? (
        <span className={styles.arrow} aria-hidden="true">
          <svg className={styles.arrowIcon} viewBox="0 0 16 16" focusable="false">
            <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </span>
      ) : null}
    </>
  );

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
