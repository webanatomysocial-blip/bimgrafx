import Link from "next/link";
import { Container } from "@/components/website/shared/Container/Container";
import { SiteMenu } from "@/components/website/layout/SiteMenu/SiteMenu";
import { menuColumns, menuList } from "@/content/website/navigation";
import { headerCopy } from "@/content/website/section-copy";
import { getSiteSettings } from "@/lib/website/site-settings";
import styles from "./Header.module.css";

// Fixed over the page, as in the reference: it covers the first section and stays visible while scrolling.
// The logo is a text placeholder until the approved logo asset is supplied (see docs/REFERENCE-GLOBAL-COMPONENTS.md).
export async function Header() {
  const settings = await getSiteSettings();
  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <Link href="/" className={styles.logo} aria-label="Bimgrafx, home">
          Bimgrafx
        </Link>

        <p className={styles.badge}>{headerCopy.badge}</p>

        <SiteMenu
          columns={menuColumns}
          mobileItems={menuList}
          contact={{ email: settings?.contactEmail ?? null, phone: settings?.contactPhone ?? null }}
          socialLinks={settings?.socialLinks ?? []}
        />
      </Container>
    </header>
  );
}
