"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { AnimatedLink } from "@/components/website/shared/AnimatedLink/AnimatedLink";
import { headerCopy } from "@/content/website/section-copy";
import { menuSocialRowFor } from "@/content/website/social-icons";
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

const glyphStyle = (src: string): CSSProperties => ({ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` });

// Disclosure panel under the header, as in the reference. It is not a modal: the page keeps scrolling behind it.
// The whole panel (background, columns, contact, photo) slides and fades as one element. Closed panels stay in the DOM,
// hidden with visibility, so the open and close transitions run in both directions.
export function SiteMenu({ columns, mobileItems, contact, socialLinks }: SiteMenuProps) {
  const [open, setOpen] = useState(false);
  // True from the moment the menu starts closing until the toggle's close animation ends, so the plus can turn into a plus.
  const [closing, setClosing] = useState(false);
  const [shownPath, setShownPath] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const pathname = usePathname();

  const openMenu = () => {
    setClosing(false);
    setOpen(true);
  };
  const closeMenu = () => {
    setClosing(true);
    setOpen(false);
  };

  // Close when the route changes. Adjusting state during render avoids an extra effect pass.
  if (pathname !== shownPath) {
    setShownPath(pathname);
    if (open) closeMenu();
  }

  // While open: Escape closes and returns focus to the button (if focus was inside), and a press outside closes.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) closeMenu();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const focusInside = rootRef.current?.contains(document.activeElement) ?? false;
      closeMenu();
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
    if (next && !event.currentTarget.contains(next)) closeMenu();
  };

  const renderItem = (item: NavItem) =>
    item.href ? (
      <AnimatedLink href={item.href} className={styles.link}>
        {item.label}
      </AnimatedLink>
    ) : (
      <span className={styles.unlinked}>{item.label}</span>
    );

  // The five reference glyphs are always shown. A glyph is a link only when the CMS holds its URL.
  const socialRow = menuSocialRowFor(socialLinks);

  return (
    <div ref={rootRef} className={styles.menu} onBlur={onBlur}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? closeMenu() : openMenu())}
      >
        <span>Menu</span>
        {/* Reference artwork: a 16px square with a 1px border. The plus is a 12px SVG inside it, and only the SVG turns. */}
        <span className={styles.box} aria-hidden="true">
          <svg
            className={joinClasses(styles.plusSvg, closing && styles.closing)}
            viewBox="0 0 24 24"
            focusable="false"
            onAnimationEnd={() => setClosing(false)}
          >
            <path d="M3.75 12h16.5M12 3.75v16.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </span>
      </button>

      <div id={panelId} className={joinClasses(styles.panel, open && styles.panelOpen)} data-lenis-prevent>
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

        <div className={styles.contact}>
          {contact.email ? (
            <a href={`mailto:${contact.email}`} className={styles.email}>
              {contact.email}
            </a>
          ) : (
            // Keeps the reference spacing when the CMS has no email yet.
            <span className={styles.email} aria-hidden="true" />
          )}
          <p className={styles.phone}>{contact.phone ?? ""}</p>
          <ul className={styles.social}>
            {socialRow.map((item) =>
              item.url ? (
                <li key={item.platform}>
                  <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={item.platform}>
                    <span className={styles.glyph} style={glyphStyle(item.icon)} aria-hidden="true" />
                  </a>
                </li>
              ) : (
                <li key={item.platform}>
                  <span className={styles.glyph} style={glyphStyle(item.icon)} aria-hidden="true" />
                </li>
              ),
            )}
          </ul>
        </div>

        {/* Decorative photo from the reference (the tall building from below), with its caption. Shown from 1200px only. */}
        <div className={styles.photo}>
          <Image src="/assets/navigation/menu-photo.webp" alt="" fill unoptimized className={styles.photoImage} />
          <p className={styles.caption}>{headerCopy.photoCaption}</p>
        </div>
      </div>
    </div>
  );
}
