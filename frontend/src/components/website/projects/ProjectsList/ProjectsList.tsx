import Link from "next/link";
import { ArchitecturalGrid } from "@/components/website/shared/ArchitecturalGrid/ArchitecturalGrid";
import { Container } from "@/components/website/shared/Container/Container";
import { Section } from "@/components/website/shared/Section/Section";
import { ProjectsLoadMore } from "./ProjectsLoadMore";
import { projectsList } from "@/content/website";
import { getProjectCategories, getProjectFilters, getProjects, getServices } from "@/lib/cms/cached";
import { getSiteSettings } from "@/lib/website/site-settings";
import styles from "./ProjectsList.module.css";

type SearchParams = Record<string, string | string[] | undefined>;
type Option = { value: string; label: string };
type Group = { field: "country" | "category" | "service"; label: string; options: Option[] };

// A single text value from the URL. Repeated or empty values are ignored, so "All" (empty) applies no filter.
function pick(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

// Filters, heading and grid, read from the URL. Published projects only (the API never returns drafts or archived projects).
// The first page renders here; more load on request with the same filters. A failed CMS read throws, so the route's error boundary shows the error state.
export async function ProjectsList({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const filters = { country: pick(params.country), category: pick(params.category), service: pick(params.service) };

  const [settings, categories, services, facets] = await Promise.all([
    getSiteSettings(),
    getProjectCategories(),
    getServices(),
    getProjectFilters(),
  ]);
  const pageSize = settings?.portfolioPageSize ?? projectsList.defaultPageSize;
  const envelope = await getProjects({ page: 1, limit: pageSize, ...filters });
  const projects = envelope?.data ?? [];
  const totalPages = envelope?.pagination?.totalPages ?? 1;

  const groups: Group[] = [
    { field: "country", label: projectsList.groups.country, options: (facets?.data.countries ?? []).map((c) => ({ value: c, label: c })) },
    { field: "category", label: projectsList.groups.category, options: (categories?.data ?? []).map((c) => ({ value: c.slug, label: c.name })) },
    { field: "service", label: projectsList.groups.service, options: (services?.data ?? []).map((s) => ({ value: s.slug, label: s.name })) },
  ].filter((group) => group.options.length > 0) as Group[];

  return (
    <Section className={styles.section} label="Projects">
      <ArchitecturalGrid variant="light" className={styles.gridLines} />
      <Container variant="wide" className={styles.inner}>
        <div className={styles.heading}>
          <h2 className={styles.title}>{projectsList.title}</h2>
          <p className={styles.intro}>{projectsList.intro}</p>
        </div>
        {/* Keyed by the filters: a client navigation that changes them remounts the radios and the Load More list. */}
        <div className={styles.body} key={JSON.stringify(filters)}>
          <form className={styles.filters} action="/projects" method="get" aria-label={projectsList.filtersTitle}>
            <div className={styles.filterHead}>
              <p className={styles.filterTitle}>{projectsList.filtersTitle}</p>
              <Link href="/projects" className={styles.clear}>
                {projectsList.clearLabel}
              </Link>
            </div>
            {groups.map((group) => (
              <details key={group.field} className={styles.group} open>
                <summary className={styles.groupTitle}>{group.label}</summary>
                <div role="radiogroup" aria-label={group.label} className={styles.options}>
                  <label className={styles.option}>
                    <input type="radio" name={group.field} value="" defaultChecked={!filters[group.field]} />
                    <span>{projectsList.allLabel}</span>
                  </label>
                  {group.options.map((option) => (
                    <label key={option.value} className={styles.option}>
                      <input type="radio" name={group.field} value={option.value} defaultChecked={filters[group.field] === option.value} />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </details>
            ))}
            <button type="submit" className={styles.apply}>
              {projectsList.applyLabel}
            </button>
          </form>
          <div className={styles.results}>
            {projects.length === 0 ? (
              <p className={styles.empty} role="status">
                {projectsList.empty}
              </p>
            ) : (
              <ProjectsLoadMore initialProjects={projects} initialTotalPages={totalPages} pageSize={pageSize} filters={filters} />
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}

// Shown while the projects load: the same layout with empty tiles, so the page does not jump.
export function ProjectsListSkeleton() {
  return (
    <Section className={styles.section} label="Projects loading">
      <Container variant="wide" className={styles.inner}>
        <ul className={styles.grid} aria-hidden="true">
          {Array.from({ length: projectsList.defaultPageSize }, (_, index) => (
            <li key={index} className={styles.skeleton} />
          ))}
        </ul>
      </Container>
    </Section>
  );
}
