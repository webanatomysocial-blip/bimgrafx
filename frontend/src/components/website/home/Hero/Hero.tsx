import Image from "next/image";
import { Button } from "@/components/website/shared/Button/Button";
import { HeroIntro } from "@/components/website/home/Hero/HeroIntro";
import { heroClients, heroCopy } from "@/content/website/home-hero";
import { heroStatistic } from "@/content/website/company";
import styles from "./Hero.module.css";

function ClientLogo({ client, decorative = false }: { client: (typeof heroClients)[number]; decorative?: boolean }) {
  return (
    <Image
      src={client.src}
      alt={decorative ? "" : client.name}
      width={client.width}
      height={client.height}
      className={styles.client}
      style={{ width: client.box.width, height: client.box.height, objectFit: client.fit }}
    />
  );
}

// Server component. The wordmark carries data-intro-target: the intro measures it, so the hero layout must stay the single source of its position.
export function Hero() {
  return (
    <section className={styles.hero} aria-label="Introduction">
      <HeroIntro />
      <Image
        src="/assets/home/hero/hero-aerial.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className={styles.photo}
      />

      <div className={styles.content}>
        <Image
          data-intro-target
          src="/assets/brand/bimgrafx-wordmark-white.png"
          alt="Bimgrafx"
          width={2172}
          height={724}
          priority
          className={styles.wordmark}
        />
        <p data-intro-copy className={styles.description}>{heroCopy.description}</p>
      </div>

      <div data-intro-clients className={styles.figure}>
        <p className={styles.figureValue}>
          {heroStatistic.value}
          {heroStatistic.suffix}
        </p>
        <p className={styles.figureLabel}>{heroStatistic.label}</p>
      </div>

      <div data-intro-clients className={styles.clients}>
        <div className={styles.track}>
          <ul className={styles.set} aria-label="Clients">
            {heroClients.map((client) => (
              <li key={client.name}>
                <ClientLogo client={client} />
              </li>
            ))}
          </ul>
          {/* Second copy makes the loop seamless. Decorative: hidden from assistive technology. */}
          <ul className={styles.set} aria-hidden="true">
            {heroClients.map((client) => (
              <li key={client.name}>
                <ClientLogo client={client} decorative />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div data-intro-cta className={styles.cta}>
        <Button href={heroCopy.ctaHref} className={styles.ctaButton}>{heroCopy.ctaLabel}</Button>
      </div>
    </section>
  );
}
