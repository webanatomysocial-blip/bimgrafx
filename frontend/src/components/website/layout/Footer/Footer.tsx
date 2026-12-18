import Image from "next/image";
import { joinClasses } from "@/lib/join-classes";
import { currentYear } from "@/lib/website/current-year";
import { getSiteSettings } from "@/lib/website/site-settings";
import { AnimatedLink } from "@/components/website/shared/AnimatedLink/AnimatedLink";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Button } from "@/components/website/shared/Button/Button";
import { Container } from "@/components/website/shared/Container/Container";
import { footerBrands } from "@/content/website/brands";
import { footerBuildingTypes, footerDisciplines, footerLegalLinks, footerServiceLinks, siteNavigation } from "@/content/website/navigation";
import { footerCopy } from "@/content/website/section-copy";
import { followListFor } from "@/content/website/social-icons";
import type { NavItem } from "@/content/website/types";
import { BackToTop } from "./BackToTop";
import styles from "./Footer.module.css";

// Server component. Bands top to bottom, as on the reference: dark CTA, dark navigation, light brand strip, dark bottom band
// (services row, then the legal row). The architectural grid sits on the three dark bands only. The office section is rendered
// by the layout above the footer. Not built: newsletter sign-up (shown disabled). Legal pages and the credit link are text until approved.
export async function Footer() {
  const [year, settings] = await Promise.all([currentYear(), getSiteSettings()]);
  const follow = followListFor(settings?.socialLinks ?? []);

  const renderNavItem = (item: NavItem) =>
    item.href ? (
      <AnimatedLink href={item.href} className={styles.link} variant="underline">
        {item.label}
      </AnimatedLink>
    ) : (
      <span className={styles.text}>{item.label}</span>
    );

  return (
    <footer className={styles.footer}>
      <section className={styles.cta} aria-labelledby="footer-cta-heading">
        <ArchitecturalGrid variant="dark" columns="footer-split" />
        <div className={styles.ctaInner}>
          <h2 id="footer-cta-heading" className={joinClasses("type-h2", styles.headline)}>
            {footerCopy.headline}
          </h2>
          <Button href={footerCopy.ctaHref} tone="footer" className={styles.ctaButton}>
            {footerCopy.ctaLabel}
          </Button>
        </div>
        {/* Right half of the band (from the 49% line). The newsletter has no backend yet, so its fields are shown disabled with a
            status line: it never pretends to subscribe. */}
        <div className={styles.ctaAside}>
          <BackToTop />
          <div role="group" aria-labelledby="footer-newsletter-label" className={styles.newsletter}>
            <p id="footer-newsletter-label" className={styles.newsletterLabel}>
              Email address
            </p>
            <div className={styles.newsletterRow}>
              <input
                type="email"
                name="newsletter-email"
                placeholder="you@company.com"
                aria-label="Email address"
                disabled
                className={styles.newsletterInput}
              />
              <button type="button" disabled className={styles.newsletterButton}>
                Subscribe
              </button>
            </div>
            <p className={styles.newsletterNote}>Newsletter sign-up is not available yet.</p>
          </div>
        </div>
      </section>

      {/* The column dividers are drawn per column in the CSS (the reference stops each one at its column's height). */}
      <div className={styles.navigation}>
        <div className={styles.frame}>
          <div className={styles.grid}>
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

            <div className={styles.column}>
              <p className={styles.label}>Disciplines</p>
              <ul className={styles.list}>
                {footerDisciplines.map((discipline) => (
                  <li key={discipline} className={styles.text}>
                    {discipline}
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.column}>
              <p className={styles.label}>Follow</p>
              <ul className={styles.list}>
                {follow.map((item) => (
                  <li key={item.label}>
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                        {item.label}
                      </a>
                    ) : (
                      <span className={styles.text}>{item.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.brands}>
        <Container>
          <ul className={styles.brandList}>
            {footerBrands.map((brand) => (
              <li key={brand.name} className={styles.brandBox}>
                <Image
                  src={brand.src}
                  alt={brand.name}
                  width={brand.width}
                  height={brand.height}
                  className={styles.brandImage}
                />
              </li>
            ))}
          </ul>
        </Container>
      </div>

      <div className={styles.bottom}>
        <div className={styles.frame}>
          <ul className={styles.services}>
            {footerServiceLinks.map((item) => (
              <li key={item.label}>{renderNavItem(item)}</li>
            ))}
          </ul>
          {/* Legal pages are planned: labels stay text until approved (liveHref returns no link for them). The credit is text
              only: the reference has no link on it, and no approved Web Anatomy destination is recorded. */}
          <div className={styles.legal}>
            <p className={styles.copyright}>
              © {year} {footerCopy.copyrightHolder}
            </p>
            {footerLegalLinks.map((item) =>
              item.href ? (
                <AnimatedLink key={item.label} href={item.href} className={styles.legalLink} variant="underline">
                  {item.label}
                </AnimatedLink>
              ) : (
                <span key={item.label}>{item.label}</span>
              ),
            )}
            <p className={styles.credit}>
              Designed by @<span className={styles.creditName}>Web Anatomy</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
