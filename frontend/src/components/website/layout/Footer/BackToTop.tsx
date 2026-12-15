"use client";

import styles from "./Footer.module.css";

// href="#" scrolls to the top without JavaScript. With JavaScript the page scrolls through the Lenis instance (see SmoothScroll).
export function BackToTop() {
  return (
    <a
      href="#"
      className={styles.backToTop}
      onClick={(event) => {
        event.preventDefault();
        window.dispatchEvent(new Event("bgx:scroll-top"));
      }}
    >
      <span className={styles.backIcon} aria-hidden="true">
        <svg viewBox="0 0 16 16" focusable="false">
          <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </span>
      Back to top
    </a>
  );
}
