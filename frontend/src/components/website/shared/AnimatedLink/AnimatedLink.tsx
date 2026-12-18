"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import { isCurrentRoute } from "@/lib/website/routes";
import styles from "./AnimatedLink.module.css";

// Default: hover and keyboard focus roll the label up and replace it with an identical copy. The copy is aria-hidden, so the link is announced once.
// "underline": the footer links. The reference shows an underline on hover and no roll.
// "disabled": a planned route. It rolls the same way but is not a link.
export function AnimatedLink({ href, className, variant = "roll", disabled = false, children }: { href: string; className?: string; variant?: "roll" | "underline"; disabled?: boolean; children: ReactNode }) {
  const pathname = usePathname();
  if (variant === "underline") {
    return (
      <Link
        href={href}
        prefetch={false}
        className={joinClasses(styles.underline, className)}
        aria-current={isCurrentRoute(href, pathname) ? "page" : undefined}
      >
        {children}
      </Link>
    );
  }
  if (disabled) {
    return (
      <span className={joinClasses(styles.link, className)} aria-disabled="true">
        <span className={styles.face}>{children}</span>
        <span className={styles.faceRolled} aria-hidden="true">
          {children}
        </span>
      </span>
    );
  }
  return (
    // Prefetch is off: several destinations are not built yet, and prefetching them only logs 404s.
    <Link
      href={href}
      prefetch={false}
      className={joinClasses(styles.link, className)}
      aria-current={isCurrentRoute(href, pathname) ? "page" : undefined}
    >
      <span className={styles.face}>{children}</span>
      <span className={styles.faceRolled} aria-hidden="true">
        {children}
      </span>
    </Link>
  );
}
