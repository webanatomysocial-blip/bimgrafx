"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, Pencil, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useSeoPages, useSyncSeoPages } from "@/lib/api/hooks";
import { formatDate } from "@/lib/format";
import type { SeoPageListItem, SeoPageStatus } from "@/lib/api/types";
import { EmptyState, ErrorState, LoadingRows, PageHeader } from "./common";

type Filter = "all" | SeoPageStatus | "custom" | "defaults" | "not-connected";

const FILTER_LABEL: Record<Filter, string> = {
  all: "All pages",
  active: "Active",
  planned: "Planned",
  retired: "Retired",
  custom: "Custom SEO",
  defaults: "Using defaults",
  "not-connected": "Not connected to SEO",
};

const STATUS_LABEL: Record<SeoPageStatus, string> = {
  active: "Active",
  planned: "Planned",
  retired: "Retired",
};

function matches(page: SeoPageListItem, filter: Filter, query: string): boolean {
  if (filter === "active" || filter === "planned" || filter === "retired") {
    if (page.status !== filter) return false;
  }
  if (filter === "custom" && !page.hasOverrides) return false;
  if (filter === "defaults" && page.hasOverrides) return false;
  if (filter === "not-connected" && !(page.status === "active" && !page.seoIntegrated)) return false;
  if (!query) return true;
  const q = query.toLowerCase();
  return [page.name, page.path, page.title].some((value) => value.toLowerCase().includes(q));
}

/**
 * Lists the static pages. The list comes from the page manifest, which is generated from the Next.js routes.
 * Sync Pages re-reads that manifest. Adding a page in code and syncing adds it here; this never creates a route.
 */
export function SeoPagesList() {
  const pages = useSeoPages();
  const sync = useSyncSeoPages();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const visible = useMemo(() => (pages.data ?? []).filter((p) => matches(p, filter, query.trim())), [pages.data, filter, query]);

  const runSync = async () => {
    try {
      const result = await sync.mutateAsync();
      const { added, removed, total } = result.summary;
      const changes = [...added.map((key) => `added ${key}`), ...removed.map((key) => `removed ${key}`)];
      toast.success(`Pages synced: ${total} in the manifest${changes.length ? `, ${changes.join(", ")}` : ", no changes"}`);
    } catch {
      toast.error("Could not sync the pages. Check that the page manifest was generated.");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="SEO Management"
        description="Search and social settings for the public pages. Changes take effect without a new deployment. Pages are built in code; this edits their metadata."
        actions={
          <Button variant="outline" onClick={runSync} disabled={sync.isPending}>
            <RefreshCw className={sync.isPending ? "animate-spin" : undefined} /> {sync.isPending ? "Syncing..." : "Sync pages"}
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            aria-label="Search pages"
            placeholder="Search pages"
            className="pl-9"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <Select value={filter} onValueChange={(value) => setFilter(value as Filter)}>
          <SelectTrigger aria-label="Filter pages" className="w-full sm:w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(FILTER_LABEL) as Filter[]).map((key) => (
              <SelectItem key={key} value={key}>
                {FILTER_LABEL[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {pages.isPending ? <LoadingRows rows={6} /> : null}
      {pages.isError ? <ErrorState error={pages.error} onRetry={() => pages.refetch()} /> : null}

      {pages.data && visible.length === 0 ? (
        <EmptyState title="No pages match" description="Try another search or filter." />
      ) : null}

      {pages.data && visible.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Page</TableHead>
                <TableHead>URL</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>SEO title</TableHead>
                <TableHead>SEO settings</TableHead>
                <TableHead>Indexing</TableHead>
                <TableHead>Last updated</TableHead>
                <TableHead className="text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((page) => (
                <TableRow key={page.pageKey}>
                  <TableCell className="font-medium">
                    <span className="flex flex-col gap-1">
                      {page.name}
                      {page.status === "active" && !page.seoIntegrated ? (
                        <Badge variant="outline" className="w-fit">
                          Not connected to SEO
                        </Badge>
                      ) : null}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    <span className="flex items-center gap-2">
                      {page.path}
                      {page.status === "active" ? (
                        <a
                          href={page.path}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${page.name} (opens in a new tab)`}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <ExternalLink className="size-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={page.status === "active" ? "secondary" : "outline"}>{STATUS_LABEL[page.status]}</Badge>
                  </TableCell>
                  <TableCell className="max-w-xs truncate">{page.title}</TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">{page.hasOverrides ? "Custom" : "Defaults"}</span>
                  </TableCell>
                  <TableCell>{page.robotsIndex ? "Indexed" : "Noindex"}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{page.updatedAt ? formatDate(page.updatedAt) : "Never"}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" aria-label={`Edit SEO for ${page.name}`} render={<Link href={`/admin/seo/${page.pageKey}`} />}>
                      <Pencil /> Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}
    </div>
  );
}
