import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { AdminProviders } from "@/components/admin/providers";

// Only admin routes get this title; the root layout is shared with the public site.
export const metadata: Metadata = {
  title: { default: "Admin · Bimgrafx", template: "%s · Admin · Bimgrafx" },
  robots: { index: false, follow: false },
};

// Admin-only typography. Applied through the .admin-root wrapper so the public site is unaffected.
const inter = Inter({ variable: "--font-admin", subsets: ["latin"] });

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`admin-root ${inter.variable}`}>
      <AdminProviders>{children}</AdminProviders>
    </div>
  );
}
