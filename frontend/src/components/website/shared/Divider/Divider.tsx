import { joinClasses } from "@/lib/join-classes";
import styles from "./Divider.module.css";

export function Divider({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  return <hr className={joinClasses(styles.divider, tone === "dark" && styles.dark, className)} />;
}
