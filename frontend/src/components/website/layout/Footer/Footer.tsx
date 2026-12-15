import Image from "next/image";
import { joinClasses } from "@/lib/join-classes";
import { currentYear } from "@/lib/website/current-year";
import { getSiteSettings } from "@/lib/website/site-settings";
import { AnimatedLink } from "@/components/website/shared/AnimatedLink/AnimatedLink";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Button } from "@/components/website/shared/Button/Button";
import { Container } from "@/components/website/shared/Container/Container";
import { footerBrands } from "@/content/website/brands";
import { footerBuildingTypes, footerServiceLinks, siteNavigation } from "@/content/website/navigation";
import { footerCopy } from "@/content/website/section-copy";
import { socialIconFor, usableSocialLinks } from "@/content/website/social-icons";
import type { NavItem } from "@/content/website/types";
import { BackToTop } from "./BackToTop";
import styles from "./Footer.module.css";

// Server component, four bands top to bottom: dark CTA, dark navigation, light brand strip, dark bottom bar.
// The architectural grid sits on the two dark bands only (never on the light strip). The office section is rendered by the layout above the footer.
// Not built, as approved: the newsletter form and the "Designed by" credit.
export async function Footer() {
  const [year, settings] = await Promise.all([currentYear(), getSiteSettings()]);
  const social = usableSocialLinks(settings?.socialLinks ?? []);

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
      <section className={styles.cta} aria-labelledby="footer-cta-heading">
        <ArchitecturalGrid variant="dark" />
        <Container className={styles.ctaInner}>
          <h2 id="footer-cta-heading" className={joinClasses("type-h2", styles.headline)}>
            {footerCopy.headline}
          </h2>
          <Button href={footerCopy.ctaHref}>{footerCopy.ctaLabel}</Button>
        </Container>
      </section>

      <div className={styles.navigation}>
        <ArchitecturalGrid variant="dark" />
        <Container className={styles.navInner}>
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
                <ul className={styles.social}>
                  {social.map((link) => {
                    const icon = socialIconFor(link);
                    return (
                      <li key={link.url}>
                        <a href={link.url} target="_blank" rel="noopener noreferrer" className={styles.link} aria-label={link.label}>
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
              </div>
            ) : null}

            <div className={styles.column}>
              <BackToTop />
            </div>
          </div>

          <ul className={styles.services}>
            {footerServiceLinks.map((item) => (
              <li key={item.label}>{renderNavItem(item)}</li>
            ))}
          </ul>
        </Container>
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
        <Container className={styles.bottomInner}>
          <p className={styles.copyright}>
            © {year} {footerCopy.copyrightHolder}
          </p>
          {/* Legal pages do not exist yet, so the labels are text, not links. */}
          <p className={styles.legal}>
            <span>Privacy Policy</span>
            <span>Terms of use</span>
          </p>
        </Container>
      </div>
    </footer>
  );
}
