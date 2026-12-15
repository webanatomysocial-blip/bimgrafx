"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, Copy, Eye, FolderPlus, Pencil, Search, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useAdminProjects, usePermissions, useProjectAction, useReorderProjects, useTaxonomyOptions } from "@/lib/api/hooks";
import { formatDate } from "@/lib/format";
import { ConfirmAction, EmptyState, ErrorState, ListPagination, LoadingRows, PageHeader, StatusBadge } from "./common";

const PAGE_SIZE = 20;
const STATUS_LABELS = { all: "All statuses", draft: "Draft", published: "Published", archived: "Archived" };
const SORT_LABELS = { display_order: "Display order", updated_at: "Recently updated", published_at: "Recently published", title: "Title (A–Z)" };
const BULK_LABELS = {
  publish: "Publish",
  unpublish: "Move to draft",
  archive: "Archive",
  feature: "Feature",
  unfeature: "Remove feature",
  delete: "Delete",
};
type BulkAction = keyof typeof BULK_LABELS;
const PUBLISH_ACTIONS: BulkAction[] = ["publish", "unpublish", "archive"];

export function PortfolioListPage() {
  const [q, setQ] = useState("");
  const search = useDebouncedValue(q.trim());
  const [status, setStatus] = useState<keyof typeof STATUS_LABELS>("all");
  const [categoryId, setCategoryId] = useState("all");
  const [sort, setSort] = useState<keyof typeof SORT_LABELS>("display_order");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number[]>([]);
  const [bulk, setBulk] = useState<BulkAction | "">("");

  const categories = useTaxonomyOptions("project-category");
  const list = useAdminProjects({
    page,
    limit: PAGE_SIZE,
    q: search || undefined,
    status,
    categoryId: categoryId === "all" ? undefined : Number(categoryId),
    sort,
    order: sort === "title" ? "asc" : sort === "display_order" ? "asc" : "desc",
  });
  const actions = useProjectAction();
  const reorder = useReorderProjects();
  const { can } = usePermissions();
  const canPublish = can("content:publish");
  const canDelete = can("content:delete");
  const bulkItems = Object.fromEntries(
    Object.entries(BULK_LABELS).filter(([value]) => (PUBLISH_ACTIONS.includes(value as BulkAction) ? canPublish : value === "delete" ? canDelete : true)),
  ) as typeof BULK_LABELS;

  const rows = list.data?.data ?? [];
  // Reordering swaps two rows on the current page and saves the page's new sequence.
  const canReorder = sort === "display_order" && !search && status === "all" && categoryId === "all" && can("content:write");
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const ids = rows.map((r) => r.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorder.mutate(ids);
  };
  const allSelected = rows.length > 0 && rows.every((r) => selected.includes(r.id));

  const resetPage = () => {
    setPage(1);
    setSelected([]);
  };
  const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = () => setSelected(allSelected ? [] : rows.map((r) => r.id));

  const runBulk = async () => {
    if (!bulk || selected.length === 0) return;
    // Unpublish and archive remove published projects from the site; the server requires this confirmation.
    await actions.bulk.mutateAsync({ ids: selected, action: bulk, confirmUnpublish: bulk === "unpublish" || bulk === "archive" });
    setSelected([]);
    setBulk("");
  };

  const categoryItems: Record<string, string> = { all: "All categories" };
  for (const c of categories.data ?? []) categoryItems[String(c.id)] = c.name;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Portfolio"
        description="Manage projects, galleries and their order on the site."
        actions={
          <Button render={<Link href="/admin/portfolio/new" />}>
            <FolderPlus /> New project
          </Button>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search projects"
            placeholder="Search title, client or location"
            className="pl-8"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              resetPage();
            }}
          />
        </div>
        <Select value={status} onValueChange={(v) => { setStatus((v ?? "all") as typeof status); resetPage(); }} items={STATUS_LABELS}>
          <SelectTrigger aria-label="Filter by status" className="w-full lg:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={categoryId} onValueChange={(v) => { setCategoryId(v ?? "all"); resetPage(); }} items={categoryItems}>
          <SelectTrigger aria-label="Filter by category" className="w-full lg:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {(categories.data ?? []).map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => { setSort((v ?? "display_order") as typeof sort); resetPage(); }} items={SORT_LABELS}>
          <SelectTrigger aria-label="Sort projects" className="w-full lg:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selected.length > 0 ? (
        <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 px-4 py-3 sm:flex-row sm:items-center" role="region" aria-label="Bulk actions">
          <span className="text-sm font-medium">{selected.length} selected</span>
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <Select value={bulk} onValueChange={(v) => setBulk((v ?? "") as BulkAction | "")} items={bulkItems}>
              <SelectTrigger aria-label="Bulk action" className="w-44">
                <SelectValue placeholder="Choose action" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(bulkItems).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ConfirmAction
              trigger={<Button variant="outline" disabled={!bulk}>Apply</Button>}
              title={bulk === "delete" ? "Delete selected projects?" : "Apply to selected projects?"}
              description={`This will ${bulk ? BULK_LABELS[bulk].toLowerCase() : "change"} ${selected.length} project${selected.length === 1 ? "" : "s"}.${bulk === "delete" ? " Deleted projects cannot be recovered." : ""} ${bulk === "unpublish" || bulk === "archive" ? " Published items are removed from the public website until they are published again." : ""}`}
              confirmLabel={bulk ? BULK_LABELS[bulk] : "Apply"}
              destructive={bulk === "delete"}
              disabled={!bulk}
              onConfirm={runBulk}
            />
          </div>
        </div>
      ) : null}

      {list.isError ? (
        <ErrorState error={list.error} onRetry={() => list.refetch()} />
      ) : list.isPending ? (
        <LoadingRows />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={FolderPlus}
          title={search || status !== "all" || categoryId !== "all" ? "No projects match these filters" : "No projects yet"}
          description="Add your first project to see it here."
          action={
            <Button render={<Link href="/admin/portfolio/new" />} variant="outline">
              New project
            </Button>
          }
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      <input type="checkbox" aria-label="Select all on this page" className="size-4 accent-primary" checked={allSelected} onChange={toggleAll} />
                    </TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead className="hidden md:table-cell">Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="sm:table-cell">Order</TableHead>
                    <TableHead className="hidden lg:table-cell">Updated</TableHead>
                    <TableHead className="w-28 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((project, index) => (
                    <TableRow key={project.id} data-state={selected.includes(project.id) ? "selected" : undefined}>
                      <TableCell>
                        <input type="checkbox" aria-label={`Select ${project.title}`} className="size-4 accent-primary" checked={selected.includes(project.id)} onChange={() => toggle(project.id)} />
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <div className="flex items-center gap-3">
                          <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">
                            {project.coverImage?.thumbnailUrl ? <Image src={project.coverImage.thumbnailUrl} alt="" fill sizes="40px" unoptimized className="object-cover" /> : null}
                          </div>
                          <div className="min-w-0">
                            <Link href={`/admin/portfolio/${project.id}/edit`} className="block truncate font-medium hover:underline">
                              {project.title}
                            </Link>
                            <span className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="truncate">{[project.clientName, project.location].filter(Boolean).join(" · ") || `/${project.slug}`}</span>
                              {project.isFeatured ? <Badge variant="outline" className="gap-1"><Star className="size-3" />Featured</Badge> : null}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{project.category?.name ?? <span className="text-muted-foreground">—</span>}</TableCell>
                      <TableCell>
                        <StatusBadge status={project.status} />
                      </TableCell>
                      <TableCell className="tabular-nums">
                        <div className="flex items-center gap-1">
                          <span className="w-8">{project.displayOrder}</span>
                          {canReorder ? (
                            <>
                              <Button variant="ghost" size="icon-sm" aria-label={`Move ${project.title} up`} disabled={reorder.isPending || index === 0} onClick={() => move(index, -1)}>
                                <ArrowUp />
                              </Button>
                              <Button variant="ghost" size="icon-sm" aria-label={`Move ${project.title} down`} disabled={reorder.isPending || index === rows.length - 1} onClick={() => move(index, 1)}>
                                <ArrowDown />
                              </Button>
                            </>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="hidden whitespace-nowrap lg:table-cell">{formatDate(project.updatedAt)}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${project.title}`} render={<Link href={`/admin/portfolio/${project.id}/edit`} />}>
                            <Pencil />
                          </Button>
                          <Button variant="ghost" size="icon-sm" aria-label={`Preview ${project.title}`} render={<Link href={`/admin/portfolio/${project.id}/preview`} />}>
                            <Eye />
                          </Button>
                          <ConfirmAction
                            trigger={
                              <Button variant="ghost" size="icon-sm" aria-label={`Duplicate ${project.title}`}>
                                <Copy />
                              </Button>
                            }
                            title="Duplicate this project?"
                            description="The copy is saved as a draft with its gallery and services, under a new slug."
                            confirmLabel="Duplicate"
                            onConfirm={() => actions.duplicate.mutateAsync(project.id).then(() => undefined)}
                          />
                          {canDelete ? (
                            <ConfirmAction
                              trigger={
                                <Button variant="ghost" size="icon-sm" aria-label={`Delete ${project.title}`} className="text-destructive hover:text-destructive">
                                  <Trash2 />
                                </Button>
                              }
                              title="Delete this project?"
                              description={`"${project.title}" and its gallery will be permanently removed.`}
                              confirmLabel="Delete"
                              destructive
                              onConfirm={() => actions.remove.mutateAsync(project.id).then(() => undefined)}
                            />
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <ListPagination pagination={list.data?.pagination} onPageChange={(p) => { setPage(p); setSelected([]); }} />
    </div>
  );
}
