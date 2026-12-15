"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronsUpDown, ExternalLink, Hexagon, LogOut, UserRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { useLogout, useSession } from "@/lib/api/hooks";
import type { SessionInfo } from "@/lib/api/types";
import { ErrorState } from "./common";
import { SESSION_EXPIRED_EVENT } from "./providers";
import { NAV_ITEMS, SEGMENT_LABELS } from "./nav";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Breadcrumbs({ pathname }: { pathname: string }) {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs = segments.map((segment, index) => {
    const href = "/" + segments.slice(0, index + 1).join("/");
    // Numeric ids in the path are shown as "Item" instead of the raw number.
    const label = /^\d+$/.test(segment) ? "Item" : (SEGMENT_LABELS[segment] ?? segment);
    return { href, label };
  });
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb.href} className="flex min-w-0 items-center gap-1.5">
              {index > 0 ? <span aria-hidden>/</span> : null}
              {last ? (
                <span className="truncate font-medium text-foreground" aria-current="page">
                  {crumb.label}
                </span>
              ) : (
                <Link href={crumb.href} className="truncate hover:text-foreground">
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Shell({ session, children }: { session: SessionInfo; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const logout = useLogout();
  const permissions = new Set(session.permissions);
  const visible = NAV_ITEMS.filter((item) => !item.permission || permissions.has(item.permission));

  useEffect(() => {
    const onExpired = () => {
      queryClient.clear();
      router.replace("/admin/login?reason=expired");
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [queryClient, router]);

  const signOut = async () => {
    try {
      await logout.mutateAsync();
    } finally {
      queryClient.clear();
      router.replace("/admin/login");
    }
  };

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Hexagon className="size-4" />
            </div>
            <div className="flex flex-col group-data-[collapsible=icon]:hidden">
              <span className="text-sm font-semibold leading-none">Bimgrafx</span>
              <span className="mt-1 text-xs text-muted-foreground">Admin</span>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {visible.map((item) => {
                  const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton render={<Link href={item.href} />} isActive={active} tooltip={item.label}>
                        <item.icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton render={<a href="/" target="_blank" rel="noreferrer" />} tooltip="View website">
                <ExternalLink />
                <span>View website</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
                  <Avatar className="size-7">
                    <AvatarFallback className="text-xs">{initials(session.user.name)}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate font-medium">{session.user.name}</span>
                    <span className="truncate text-xs text-muted-foreground capitalize">{session.user.role}</span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="start" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium">{session.user.name}</span>
                      <span className="text-xs font-normal text-muted-foreground">{session.user.email}</span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push("/admin/profile")}>
                    <UserRound /> Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => void signOut()} variant="destructive">
                    <LogOut /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <SidebarTrigger />
          <div className="h-4 w-px bg-border" aria-hidden />
          <Breadcrumbs pathname={pathname} />
        </header>
        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const session = useSession();
  const router = useRouter();
  // The shell's own session check is the first request after a page load. A 401 here must send the user to sign-in,
  // the same as a 401 later on. The expiry listener lives in Shell, which is not mounted in this state.
  const expired = session.error instanceof ApiError && session.error.status === 401;
  useEffect(() => {
    if (expired) router.replace("/admin/login?reason=expired");
  }, [expired, router]);

  if (session.isPending) {
    return (
      <div className="flex min-h-svh items-center justify-center p-6" aria-busy="true">
        <div className="w-full max-w-md space-y-3">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    );
  }

  if (expired) {
    return (
      <div role="status" className="flex min-h-svh items-center justify-center p-6 text-sm text-muted-foreground">
        Your session has ended. Taking you to sign in.
      </div>
    );
  }

  if (session.isError || !session.data) {
    // Any failure other than an expired session offers a retry.
    return (
      <div className="flex min-h-svh items-center justify-center p-6">
        <div className="w-full max-w-md space-y-4">
          <ErrorState error={session.error} onRetry={() => session.refetch()} />
          <div className="flex justify-center">
            <Button variant="outline" render={<Link href="/admin/login" />}>
              Go to sign in
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <Shell session={session.data}>{children}</Shell>;
}
