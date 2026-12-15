"use client";

import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import type { SiteNavItem } from "@/components/website/layout/navigation";
import { joinClasses } from "@/lib/join-classes";
import styles from "./MobileMenu.module.css";

// Disclosure menu for screens below 1200px. Closes on Escape and on navigation.
export function MobileMenu({ items }: { items: SiteNavItem[] }) {
  const [open, setOpen] = useState(false);
  const [shownPath, setShownPath] = useState<string | null>(null);
  const panelId = useId();
  const pathname = usePathname();

  // Close when the route changes. Adjusting state during render avoids an extra effect pass.
  if (pathname !== shownPath) {
    setShownPath(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className={styles.menu}>
      <button
        type="button"
        className={joinClasses("type-button", styles.toggle)}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Close" : "Menu"}
      </button>

      <div id={panelId} className={styles.panel} hidden={!open} data-lenis-prevent>
        <nav aria-label="Mobile">
          <ul className={styles.list}>
            {items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={styles.item}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
