import { joinClasses } from "@/lib/join-classes";
import { currentYear } from "@/lib/website/current-year";
import { getSiteSettings } from "@/lib/website/site-settings";
import { AnimatedLink } from "@/components/website/shared/AnimatedLink/AnimatedLink";
import { Container } from "@/components/website/shared/Container/Container";
import { footerBuildingTypes, footerServiceLinks, siteNavigation } from "@/content/website/navigation";
import { footerCopy } from "@/content/website/section-copy";
import type { NavItem } from "@/content/website/types";
import styles from "./Footer.module.css";

// Server component. Social links and the contact line come from the CMS settings. If they are missing, they are left out.
// Not built, as approved: the newsletter form, the "Designed by" credit, and the reference's client-logo strip (no assets).
export async function Footer() {
  const [year, settings] = await Promise.all([currentYear(), getSiteSettings()]);
  const social = settings?.socialLinks ?? [];

  const renderNavItem = (item: NavItem) =>
    item.href ? (
      <AnimatedLink href={item.href} className={styles.link}>
        {item.label}
      </AnimatedLink>
    ) : (
      <span className={styles.unlinked}>{item.label}</span>
    );

  return (
    <footer className={styles.footer}>
      <Container className={styles.inner}>
        <h2 className={joinClasses("type-h2", styles.headline)}>{footerCopy.headline}</h2>

        <div className={styles.columns}>
          <nav aria-label="Footer" className={styles.column}>
            <p className={styles.label}>Explore</p>
            <ul className={styles.list}>
              {siteNavigation.map((item) => (
                <li key={item.label}>{renderNavItem(item)}</li>
              ))}
            </ul>
          </nav>

          <div className={styles.column}>
            <p className={styles.label}>Our Edge</p>
            <ul className={styles.list}>
              {footerBuildingTypes.map((type) => (
                <li key={type} className={styles.text}>
                  {type}
                </li>
              ))}
            </ul>
          </div>

          {social.length > 0 ? (
            <div className={styles.column}>
              <p className={styles.label}>Follow</p>
              <ul className={styles.list}>
                {social.map((link) => (
                  <li key={link.url}>
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Same-page anchor: the browser scrolls to the top. No script is needed. */}
          <a href="#top" className={styles.backToTop}>
            <span className={styles.backIcon} aria-hidden="true">
              <svg viewBox="0 0 16 16" focusable="false">
                <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </span>
            Back to top
          </a>
        </div>

        <ul className={styles.services}>
          {footerServiceLinks.map((item) => (
            <li key={item.label}>{renderNavItem(item)}</li>
          ))}
        </ul>

        <p className={styles.copyright}>
          © {year} {footerCopy.copyrightHolder}
        </p>
      </Container>
    </footer>
  );
}
