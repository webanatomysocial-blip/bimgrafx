import Link from "next/link";
import type { ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import styles from "./AnimatedLink.module.css";

// Hover and keyboard focus roll the label up and replace it with an identical copy. The copy is aria-hidden, so the link is announced once.
export function AnimatedLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    // Prefetch is off: several destinations are not built yet, and prefetching them only logs 404s.
    <Link href={href} prefetch={false} className={joinClasses(styles.link, className)}>
      <span className={styles.face}>{children}</span>
      <span className={styles.faceRolled} aria-hidden="true">
        {children}
      </span>
    </Link>
  );
}
