import { RequirePermission } from "@/components/admin/permission-gate";
import { SeoPageEditor } from "@/components/admin/seo-page-editor";

export const instant = false;

export default async function Page({ params }: { params: Promise<{ pageKey: string }> }) {
  const { pageKey } = await params;
  return (
    <RequirePermission permission="seo:manage">
      <SeoPageEditor pageKey={pageKey} />
    </RequirePermission>
  );
}
