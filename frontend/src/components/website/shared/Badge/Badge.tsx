import type { ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import styles from "./Badge.module.css";

export function Badge({ tone = "default", className, children }: { tone?: "default" | "inverse"; className?: string; children: ReactNode }) {
  return <span className={joinClasses("type-small", styles.badge, tone === "inverse" && styles.inverse, className)}>{children}</span>;
}
