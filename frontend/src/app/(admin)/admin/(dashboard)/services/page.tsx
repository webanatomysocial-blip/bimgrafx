import { RequirePermission } from "@/components/admin/permission-gate";
import { TaxonomyManager } from "@/components/admin/taxonomy-manager";

// The session check runs in the browser, so this page is not prerendered in its shell.
// Next.js would flag the admin routes for that; they are protected by the proxy and the API instead.
export const instant = false;

export default function Page() {
  return (
    <RequirePermission permission="services:manage">
      <TaxonomyManager
        kind="service"
        title="Services"
        singular="Service"
        description="The services you offer. Projects are tagged with these, and display order sets how they appear on the site."
        orderable
        usedBy="Projects"
      />
    </RequirePermission>
  );
}
