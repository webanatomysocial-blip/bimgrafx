"use client";

import { useEffect, useId, useRef, useState, type FocusEvent } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { AnimatedLink } from "@/components/website/shared/AnimatedLink/AnimatedLink";
import { socialIconFor, usableSocialLinks } from "@/content/website/social-icons";
import type { NavItem } from "@/content/website/types";
import { joinClasses } from "@/lib/join-classes";
import styles from "./SiteMenu.module.css";

type SocialLink = { label: string; url: string };

type SiteMenuProps = {
  /** Desktop panel (1200px and up): two columns. */
  columns: readonly (readonly NavItem[])[];
  /** Panel below 1200px: one column. */
  mobileItems: readonly NavItem[];
  contact: { email: string | null; phone: string | null };
  socialLinks: readonly SocialLink[];
};

// Disclosure panel under the header, as in the reference. It is not a modal: the page keeps scrolling behind it.
// Closed panels stay in the DOM with visibility hidden, so the open and close transitions run in both directions.
export function SiteMenu({ columns, mobileItems, contact, socialLinks }: SiteMenuProps) {
  const [open, setOpen] = useState(false);
  const [shownPath, setShownPath] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const pathname = usePathname();

  // Close when the route changes. Adjusting state during render avoids an extra effect pass.
  if (pathname !== shownPath) {
    setShownPath(pathname);
    if (open) setOpen(false);
  }

  // While open: Escape closes and returns focus to the button (if focus was inside), and a press outside closes.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const focusInside = rootRef.current?.contains(document.activeElement) ?? false;
      setOpen(false);
      if (focusInside) buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Tabbing out of the menu closes it. A blur with no new target (a click on plain panel text) does not.
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && !event.currentTarget.contains(next)) setOpen(false);
  };

  const links = usableSocialLinks(socialLinks);

  const renderItem = (item: NavItem) =>
    item.href ? (
      <AnimatedLink href={item.href} className={styles.link}>
        {item.label}
      </AnimatedLink>
    ) : (
      <span className={styles.unlinked}>{item.label}</span>
    );

  return (
    <div ref={rootRef} className={styles.menu} onBlur={onBlur}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span>Menu</span>
        {/* Reference artwork (sprite symbol 465907804): a 16.5px square outline with a centred plus. The square stays fixed;
            the plus turns into a cross when the menu is open. Inline, so the two parts can move separately. */}
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <rect x="3.75" y="3.75" width="16.5" height="16.5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1" />
          <path className={styles.plus} d="M3.75 12h16.5M12 3.75v16.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      <div id={panelId} className={joinClasses(styles.panel, open && styles.panelOpen)} data-lenis-prevent>
        {/* The content rolls in from the right (measured on the reference: about 240px over 600ms). The panel itself stays put. */}
        <div className={styles.roll}>
          <nav aria-label="Primary" className={styles.nav}>
            <div className={styles.columns}>
              {columns.map((column, index) => (
                <ul key={index} className={styles.list}>
                  {column.map((item) => (
                    <li key={item.label}>{renderItem(item)}</li>
                  ))}
                </ul>
              ))}
            </div>
            <ul className={styles.mobileList}>
              {mobileItems.map((item) => (
                <li key={item.label}>{renderItem(item)}</li>
              ))}
            </ul>
          </nav>

          {contact.email || contact.phone || links.length > 0 ? (
            <div className={styles.contact}>
              {contact.email ? (
                <a href={`mailto:${contact.email}`} className={styles.email}>
                  {contact.email}
                </a>
              ) : null}
              {contact.phone ? <p className={styles.phone}>{contact.phone}</p> : null}
              {links.length > 0 ? (
                <ul className={styles.social}>
                  {links.map((link) => {
                    const icon = socialIconFor(link);
                    return (
                      <li key={link.url}>
                        <a href={link.url} target="_blank" rel="noopener noreferrer" aria-label={link.label}>
                          {icon ? (
                            <Image src={icon} alt="" width={16} height={16} unoptimized className={styles.socialIcon} />
                          ) : (
                            link.label
                          )}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          ) : null}

          {/* Decorative photo from the reference: the tall building from below. Shown from 1200px only, as in the reference. */}
          <div className={styles.photo} aria-hidden="true">
            <Image src="/assets/navigation/menu-photo.webp" alt="" fill sizes="200px" className={styles.photoImage} />
          </div>
        </div>
      </div>
    </div>
  );
}
