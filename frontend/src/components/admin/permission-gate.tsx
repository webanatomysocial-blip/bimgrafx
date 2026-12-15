"use client";

import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { usePermissions } from "@/lib/api/hooks";
import { EmptyState, LoadingRows } from "./common";

/** Hides a whole page from roles without the permission. The API enforces the same rule on every request. */
export function RequirePermission({ permission, children }: { permission: string; children: ReactNode }) {
  const { ready, can } = usePermissions();
  if (!ready) return <LoadingRows rows={4} />;
  if (!can(permission)) {
    return <EmptyState icon={Lock} title="You do not have access to this page" description="Ask an admin if you need this." />;
  }
  return <>{children}</>;
}
