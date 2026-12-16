"use client";

import { useState } from "react";
import type { ProjectSummary } from "@/lib/api/types";
import { ProjectCard } from "@/components/website/projects/ProjectCard/ProjectCard";
import styles from "./ProjectsList.module.css";

type Filters = { country?: string; category?: string; service?: string };
type Props = { initialProjects: ProjectSummary[]; initialTotalPages: number; pageSize: number; filters: Filters };

// Published projects only: the public project API never returns drafts or archived projects. The filters travel with every page,
// so "load more" continues the filtered list. Later pages load on request; the browser holds only what the visitor has asked for.
export function ProjectsLoadMore({ initialProjects, initialTotalPages, pageSize, filters }: Props) {
  const [projects, setProjects] = useState(initialProjects);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  async function loadMore() {
    setStatus("loading");
    try {
      const params = new URLSearchParams({ page: String(page + 1), limit: String(pageSize) });
      for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
      const res = await fetch(`/api/projects?${params.toString()}`, { headers: { accept: "application/json" } });
      if (!res.ok) throw new Error(`status ${res.status}`);
      const body = (await res.json()) as { data: ProjectSummary[]; pagination?: { totalPages: number } };
      setProjects((current) => {
        const seen = new Set(current.map((project) => project.id));
        return [...current, ...body.data.filter((project) => !seen.has(project.id))];
      });
      setPage((p) => p + 1);
      setTotalPages(body.pagination?.totalPages ?? totalPages);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <ul className={styles.grid}>
        {projects.map((project) => (
          <li key={project.id}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
      {page < totalPages ? (
        <div className={styles.more}>
          <button type="button" className={styles.moreButton} onClick={loadMore} disabled={status === "loading"}>
            {status === "loading" ? "Loading…" : "Load more"}
          </button>
          {status === "error" ? (
            <p role="alert" className={styles.moreError}>
              Could not load more projects. Try again.
            </p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
