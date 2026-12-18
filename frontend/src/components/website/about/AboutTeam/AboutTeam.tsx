import Image from "next/image";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { AnimatedLink } from "@/components/website/shared/AnimatedLink/AnimatedLink";
import { Container } from "@/components/website/shared/Container/Container";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { Reveal } from "@/components/animations/Reveal/Reveal";
import { teamSection, type AboutPerson } from "@/content/website";
import { isUnbuiltRoute } from "@/lib/website/routes";
import styles from "./AboutTeam.module.css";

// Leadership photos, then the technical and operational groups. Each group is a grid of photo cards.
export function AboutTeam() {
  const joinUnbuilt = isUnbuiltRoute(teamSection.ctaHref);
  return (
    <section className={styles.section} aria-labelledby="about-team-title">
      <ArchitecturalGrid variant="light" />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.intro}>
          <SectionLabel>{teamSection.label}</SectionLabel>
          <h2 id="about-team-title" className={styles.title}>
            {teamSection.title}
          </h2>
          <p className={styles.lead}>{teamSection.intro}</p>
          <span className={styles.cta}>
            <AnimatedLink href={teamSection.ctaHref} disabled={joinUnbuilt}>
              {teamSection.ctaLabel}
            </AnimatedLink>
            <span aria-hidden="true" className={styles.arrow}>→</span>
          </span>
        </div>

        <Reveal>
          <div className={styles.leaders}>
            <SectionLabel className={styles.groupLabel}>Our Leaders</SectionLabel>
            <ul className={styles.leaderGrid}>
              {teamSection.leaders.map((person) => (
                <li key={person.name} className={styles.leader}>
                  <div className={styles.leaderPhoto}>
                    <Image src={person.image} alt={person.name} fill sizes="324px" className={styles.photo} />
                  </div>
                  <div className={styles.leaderInfo}>
                    <p className={styles.name}>{person.name}</p>
                    <p className={styles.role}>{person.role}</p>
                    {person.location ? <p className={`${styles.role} ${styles.location}`}>{person.location}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {teamSection.groups.map((group, index) => (
          <Reveal key={group.label}>
            <div className={index === 0 ? styles.group : styles.groupNext}>
              <SectionLabel className={styles.groupLabel}>{group.label}</SectionLabel>
              <ul className={styles.grid}>
                {group.people.map((person: AboutPerson) => (
                  <li key={person.name} className={styles.card}>
                    {person.linkedin ? (
                      <a
                        href={person.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.linkedin}
                        aria-label={`${person.name} on LinkedIn`}
                      >
                        <span className={styles.glyph} aria-hidden="true" />
                      </a>
                    ) : (
                      <span className={styles.linkedin} aria-hidden="true">
                        <span className={styles.glyph} />
                      </span>
                    )}
                    <div className={styles.cardPhoto}>
                      <Image src={person.image} alt={person.name} fill sizes="88px" className={styles.photo} />
                    </div>
                    <div className={styles.cardText}>
                      <p className={styles.cardName}>{person.name}</p>
                      <p className={styles.cardRole}>{person.role}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </Container>
    </section>
  );
}
