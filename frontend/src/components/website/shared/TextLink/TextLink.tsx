import Link from "next/link";
import type { ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import styles from "./TextLink.module.css";

// A plain underlined text link for inline use. For the rolling hover label, use AnimatedLink.
export function TextLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={joinClasses(styles.link, className)}>
      {children}
    </Link>
  );
}
