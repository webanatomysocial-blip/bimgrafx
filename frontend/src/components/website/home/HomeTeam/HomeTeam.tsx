import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/website/shared/Button/Button";
import { Reveal } from "@/components/animations/Reveal/Reveal";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { SectionLabel } from "@/components/website/shared/SectionLabel/SectionLabel";
import { teamCopy, teamIntro, teamSection } from "@/content/website";
import styles from "./HomeTeam.module.css";

// Homepage team: the four leaders in one row, from the About content. The full team stays on the About page.
export function HomeTeam() {
  return (
    <Section className={styles.section} label={teamCopy.eyebrow}>
      <Container variant="wide" className={styles.inner}>
        <div className={styles.heading}>
          <SectionLabel>{teamCopy.eyebrow}</SectionLabel>
          <Reveal variant="opacity" className={styles.titleFrame}>
            <h2 className={styles.title}>{teamCopy.title}</h2>
          </Reveal>
          <p className={styles.lead}>{teamIntro}</p>
          <Button href={teamCopy.ctaHref} variant="link" className={styles.cta}>
            {teamCopy.ctaLabel}
          </Button>
        </div>
        <ul className={styles.grid}>
          {teamSection.leaders.map((leader) => (
            <li key={leader.name} className={styles.card}>
              {/* Same rule as the About page: only leaders with a biography page are linked. */}
              {leader.profileSlug ? (
                <Link href={`/team/${leader.profileSlug}`} className={styles.cardLink}>
                  <LeaderCardBody leader={leader} />
                </Link>
              ) : (
                <LeaderCardBody leader={leader} />
              )}
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

type TeamLeader = (typeof teamSection.leaders)[number];

function LeaderCardBody({ leader }: { leader: TeamLeader }) {
  return (
    <>
      <div className={styles.photo}>
        <Image src={leader.image} alt={leader.name} fill sizes="(max-width: 767px) 80vw, (max-width: 1199px) 50vw, 324px" className={styles.image} />
      </div>
      <p className={styles.name}>{leader.name}</p>
      <p className={styles.role}>{leader.role}</p>
      <p className={styles.location}>{leader.location}</p>
    </>
  );
}
