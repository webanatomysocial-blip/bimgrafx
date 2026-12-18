"use client";

import { usePathname } from "next/navigation";
import styles from "./SiteOffices.module.css";

// The site-wide Offices block sits above the footer on every page except Contact, which places its own compact block before the FAQ.
// Services takes a taller top gap only (see SiteOffices.module.css); the block keeps its 460px frame.
export function SiteOffices({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/contact") return null;
  return pathname === "/services" ? <div className={styles.services}>{children}</div> : children;
}
