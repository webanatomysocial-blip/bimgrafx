import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";

// Foundation placeholder. Homepage sections are added in the next phase and read from the CMS.
export default function HomePage() {
  return (
    <Section label="Website foundation">
      <Container>
        <h1 className="type-h2">Bimgrafx</h1>
        <p className="type-lead">Public website foundation. Homepage sections are built in the next phase.</p>
      </Container>
    </Section>
  );
}
