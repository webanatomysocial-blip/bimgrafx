import { TaxonomyManager } from "@/components/admin/taxonomy-manager";

// The session check runs in the browser, so this page is not prerendered in its shell.
// Next.js would flag the admin routes for that; they are protected by the proxy and the API instead.
export const instant = false;

export default function Page() {
  return <TaxonomyManager kind="tag" title="Tags" singular="Tag" description="Tags label blog posts and help readers find related articles." usedBy="Posts" />;
}
