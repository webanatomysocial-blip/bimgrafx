"use client";

import { InsightsError } from "@/components/website/insights/InsightsError/InsightsError";

// Error boundary for the Insights listing and article pages. Shows a generic message; the error itself is not displayed.
export default function InsightsRouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <InsightsError reset={reset} />;
}
