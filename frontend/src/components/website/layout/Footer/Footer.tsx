import { currentYear } from "@/lib/website/current-year";
import { joinClasses } from "@/lib/join-classes";
import { AnimatedLink } from "@/components/website/shared/AnimatedLink/AnimatedLink";
import { Container } from "@/components/website/shared/Container/Container";
import { siteNavigation } from "@/components/website/layout/navigation";
import styles from "./Footer.module.css";

// Structure only: navigation links and the copyright line. The reference's headline, contact block and social links are content for the CMS, not hardcoded here.
export async function Footer() {
  const year = await currentYear();
  return (
    <footer className={styles.footer}>
      <Container className={styles.inner}>
        <nav aria-label="Footer" className={styles.nav}>
          <ul className={styles.list}>
            {siteNavigation.map((item) => (
              <li key={item.href}>
                <AnimatedLink href={item.href} className={styles.link}>
                  {item.label}
                </AnimatedLink>
              </li>
            ))}
          </ul>
        </nav>
        <p className={joinClasses("type-small", styles.copyright)}>© {year} Bimgrafx</p>
      </Container>
    </footer>
  );
}
