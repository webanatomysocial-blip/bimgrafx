import { RequirePermission } from "@/components/admin/permission-gate";
import { SeoPagesList } from "@/components/admin/seo-pages-list";

// The session check runs in the browser, so this page is not prerendered in its shell (see settings/page.tsx).
export const instant = false;

export default function Page() {
  return (
    <RequirePermission permission="seo:manage">
      <SeoPagesList />
    </RequirePermission>
  );
}
