"use client";

import Image from "next/image";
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
        {/* Original reference vector (sprite symbol 1247979269), stroke #ffffff. */}
        <Image src="/assets/icons/back-to-top.svg" alt="" width={18} height={18} unoptimized className={styles.backArrow} />
      </span>
      Back to top
    </a>
  );
}
