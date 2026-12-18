import { notFound } from "next/navigation";

// Rewrite target from src/proxy.ts for unknown, draft, archived and future-dated insights and projects. The URL is never
// linked and is not in the sitemap. notFound() runs while the page is prerendered, so the response is a real 404.
export default function MissingContent() {
  notFound();
}
