import Link from "next/link";
import type { ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import styles from "./AnimatedLink.module.css";

// Hover and keyboard focus roll the label up and replace it with an identical copy. The copy is aria-hidden, so the link is announced once.
export function AnimatedLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={joinClasses(styles.link, className)}>
      <span className={styles.face}>{children}</span>
      <span className={styles.faceRolled} aria-hidden="true">
        {children}
      </span>
    </Link>
  );
}
