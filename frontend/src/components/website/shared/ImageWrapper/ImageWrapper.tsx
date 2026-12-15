import type { ReactNode } from "react";
import { joinClasses } from "@/lib/join-classes";
import styles from "./ImageWrapper.module.css";

// Fixed-ratio frame for images. Put a next/image with fill inside it. The ratio is a dynamic value, so it is set inline.
export function ImageWrapper({ ratio, className, children }: { ratio: string; className?: string; children: ReactNode }) {
  return (
    <div className={joinClasses(styles.frame, className)} style={{ aspectRatio: ratio }}>
      {children}
    </div>
  );
}
