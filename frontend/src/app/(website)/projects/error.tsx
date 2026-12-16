"use client";

import { ProjectsError } from "@/components/website/projects/ProjectsError/ProjectsError";

// Error boundary for the Projects listing and detail pages. Shows a generic message; the error itself is not displayed.
export default function ProjectsRouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ProjectsError reset={reset} />;
}
