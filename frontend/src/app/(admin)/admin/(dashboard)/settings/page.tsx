import { RequirePermission } from "@/components/admin/permission-gate";
import { SettingsPage } from "@/components/admin/settings-page";

// The session check runs in the browser, so this page is not prerendered in its shell.
// Next.js would flag the admin routes for that; they are protected by the proxy and the API instead.
export const instant = false;

export default function Page() {
  return (
    <RequirePermission permission="settings:manage">
      <SettingsPage />
    </RequirePermission>
  );
}
