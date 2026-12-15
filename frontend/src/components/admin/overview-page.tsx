"use client";

import Link from "next/link";
import { ExternalLink, FileText, FolderKanban, Image as ImageIcon, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardStats } from "@/lib/api/hooks";
import { formatBytes, formatDate } from "@/lib/format";
import { EmptyState, ErrorState, PageHeader, StatusBadge } from "./common";

function StatCard({ label, value, detail, icon: Icon }: { label: string; value: string; detail?: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Card className="gap-3 p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <Icon className="size-4 text-muted-foreground" />
      </div>
      <div className="text-2xl font-semibold tabular-nums">{value}</div>
      {detail ? <div className="text-xs text-muted-foreground">{detail}</div> : null}
    </Card>
  );
}

export function OverviewPage() {
  const stats = useDashboardStats();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Overview"
        description="Live figures from the database."
        actions={
          <>
            <Button variant="outline" render={<a href="/" target="_blank" rel="noreferrer" />}>
              <ExternalLink /> View website
            </Button>
            <Button variant="outline" render={<Link href="/admin/media" />}>
              <Upload /> Upload media
            </Button>
            <Button variant="outline" render={<Link href="/admin/portfolio/new" />}>
              <Plus /> Add project
            </Button>
            <Button render={<Link href="/admin/blogs/new" />}>
              <Plus /> Create blog
            </Button>
          </>
        }
      />

      {stats.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : stats.isError ? (
        <ErrorState error={stats.error} onRetry={() => stats.refetch()} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Blogs"
              value={String(stats.data.totals.blogs)}
              detail={`${stats.data.totals.publishedBlogs} published · ${stats.data.totals.draftBlogs} drafts`}
              icon={FileText}
            />
            <StatCard
              label="Portfolio projects"
              value={String(stats.data.totals.projects)}
              detail={`${stats.data.totals.publishedProjects} published · ${stats.data.totals.draftProjects} drafts`}
              icon={FolderKanban}
            />
            <StatCard label="Featured projects" value={String(stats.data.totals.featuredProjects)} icon={FolderKanban} />
            <StatCard
              label="Media files"
              value={String(stats.data.totals.mediaFiles)}
              detail={`${formatBytes(stats.data.totals.storageBytes)} tracked in database · ${formatBytes(stats.data.totals.diskBytes)} on disk (${stats.data.totals.diskFiles} files)`}
              icon={ImageIcon}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Recently updated content</CardTitle>
                <CardDescription>Blogs and projects, newest changes first.</CardDescription>
              </CardHeader>
              <CardContent>
                {stats.data.recentContent.length === 0 ? (
                  <EmptyState title="No content yet" description="Create your first blog post or portfolio project." />
                ) : (
                  <ul className="divide-y">
                    {stats.data.recentContent.map((item) => (
                      <li key={`${item.type}-${item.id}`} className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <Link
                            href={item.type === "blog" ? `/admin/blogs/${item.id}/edit` : `/admin/portfolio/${item.id}/edit`}
                            className="truncate text-sm font-medium hover:underline"
                          >
                            {item.title}
                          </Link>
                          <div className="text-xs text-muted-foreground">
                            {item.type === "blog" ? "Blog" : "Portfolio"} · updated {formatDate(item.updatedAt, true)}
                          </div>
                        </div>
                        <StatusBadge status={item.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent activity</CardTitle>
                <CardDescription>Latest recorded changes.</CardDescription>
              </CardHeader>
              <CardContent>
                {stats.data.recentActivity.length === 0 ? (
                  <EmptyState title="No activity yet" />
                ) : (
                  <ul className="flex flex-col gap-3">
                    {stats.data.recentActivity.map((entry) => (
                      <li key={entry.id} className="text-sm">
                        <div className="truncate">{entry.summary ?? entry.action}</div>
                        <div className="text-xs text-muted-foreground">
                          {entry.userName ?? "System"} · {formatDate(entry.createdAt, true)}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
