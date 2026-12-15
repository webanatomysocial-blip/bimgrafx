import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminProviders } from "@/components/admin/providers";

// Only admin routes get this title; the root layout is shared with the public site.
export const metadata: Metadata = {
  title: { default: "Admin · Bimgrafx", template: "%s · Admin · Bimgrafx" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-root">
      <AdminProviders>{children}</AdminProviders>
    </div>
  );
}
