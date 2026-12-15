import { ProjectPreviewPage } from "@/components/admin/project-editor-pages";

// The session check runs in the browser, so this page is not prerendered in its shell.
// Next.js would flag the admin routes for that; they are protected by the proxy and the API instead.
export const instant = false;

export default function Page() {
  return <ProjectPreviewPage />;
}
