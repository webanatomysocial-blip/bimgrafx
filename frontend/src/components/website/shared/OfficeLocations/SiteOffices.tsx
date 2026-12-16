"use client";

import { usePathname } from "next/navigation";

// The site-wide Offices block sits above the footer on every page except Contact, which places its own compact block before the FAQ.
export function SiteOffices({ children }: { children: React.ReactNode }) {
  return usePathname() === "/contact" ? null : children;
}
