"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Pencil, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useSeoPages } from "@/lib/api/hooks";
import { formatDate } from "@/lib/format";
import type { SeoPageListItem } from "@/lib/api/types";
import { EmptyState, ErrorState, LoadingRows, PageHeader } from "./common";

type Filter = "all" | "implemented" | "planned" | "custom" | "defaults";

const FILTER_LABEL: Record<Filter, string> = {
  all: "All pages",
  implemented: "Implemented",
  planned: "Planned",
  custom: "Custom SEO",
  defaults: "Using defaults",
};

function matches(page: SeoPageListItem, filter: Filter, query: string): boolean {
  if (filter === "implemented" && page.status !== "implemented") return false;
  if (filter === "planned" && page.status !== "planned") return false;
  if (filter === "custom" && !page.hasOverrides) return false;
  if (filter === "defaults" && page.hasOverrides) return false;
  if (!query) return true;
  const q = query.toLowerCase();
  return [page.name, page.path, page.title].some((value) => value.toLowerCase().includes(q));
}

/** Lists the static pages. Adding a page to the registry adds it here; this never creates a route. */
export function SeoPagesList() {
  const pages = useSeoPages();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const visible = useMemo(() => (pages.data ?? []).filter((p) => matches(p, filter, query.trim())), [pages.data, filter, query]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="SEO Management"
        description="Search and social settings for the static pages. Changes take effect on the public site without a new deployment. These pages are built in code: this only edits their metadata."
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
          <SelectTrigger aria-label="Filter pages" className="w-full sm:w-56">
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
                <TableHead>Route</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>SEO title</TableHead>
                <TableHead>Indexing</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Last updated</TableHead>
                <TableHead className="text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((page) => (
                <TableRow key={page.pageKey}>
                  <TableCell className="font-medium">{page.name}</TableCell>
                  <TableCell className="font-mono text-xs">{page.path}</TableCell>
                  <TableCell>
                    <Badge variant={page.status === "implemented" ? "secondary" : "outline"}>{page.status === "implemented" ? "Implemented" : "Planned"}</Badge>
                  </TableCell>
                  <TableCell className="max-w-xs truncate">{page.title}</TableCell>
                  <TableCell>{page.robotsIndex ? "Indexed" : "Noindex"}</TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">{page.hasOverrides ? "Custom" : "Defaults"}</span>
                  </TableCell>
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
