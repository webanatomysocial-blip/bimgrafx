"use client";

import Link from "next/link";
import { useState } from "react";
import { Copy, Eye, FilePlus2, Pencil, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useAdminBlogs, useBlogAction, usePermissions, useTaxonomyOptions } from "@/lib/api/hooks";
import { formatDate } from "@/lib/format";
import { ConfirmAction, EmptyState, ErrorState, ListPagination, LoadingRows, PageHeader, StatusBadge } from "./common";

const PAGE_SIZE = 20;
const STATUS_LABELS = { all: "All statuses", draft: "Draft", published: "Published", archived: "Archived" };
const SORT_LABELS = { updated_at: "Recently updated", published_at: "Recently published", created_at: "Recently created", title: "Title (A–Z)" };
const BULK_LABELS = {
  publish: "Publish",
  unpublish: "Move to draft",
  archive: "Archive",
  feature: "Feature",
  unfeature: "Remove feature",
  delete: "Delete",
};
type BulkAction = keyof typeof BULK_LABELS;
const PUBLISH_ACTIONS: BulkAction[] = ["publish", "unpublish", "archive", "feature", "unfeature"];

export function BlogsListPage() {
  const [q, setQ] = useState("");
  const search = useDebouncedValue(q.trim());
  const [status, setStatus] = useState<keyof typeof STATUS_LABELS>("all");
  const [categoryId, setCategoryId] = useState("all");
  const [sort, setSort] = useState<keyof typeof SORT_LABELS>("updated_at");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number[]>([]);
  const [bulk, setBulk] = useState<BulkAction | "">("");

  const categories = useTaxonomyOptions("blog-category");
  const list = useAdminBlogs({
    page,
    limit: PAGE_SIZE,
    q: search || undefined,
    status,
    categoryId: categoryId === "all" ? undefined : Number(categoryId),
    sort,
    order: sort === "title" ? "asc" : "desc",
  });
  const actions = useBlogAction();

  const rows = list.data?.data ?? [];
  const allSelected = rows.length > 0 && rows.every((r) => selected.includes(r.id));

  const resetPage = () => {
    setPage(1);
    setSelected([]);
  };

  const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = () => setSelected(allSelected ? [] : rows.map((r) => r.id));

  const runBulk = async () => {
    if (!bulk || selected.length === 0) return;
    // Unpublish and archive remove published posts from the site; the server requires this confirmation.
    await actions.bulk.mutateAsync({ ids: selected, action: bulk, confirmUnpublish: bulk === "unpublish" || bulk === "archive" });
    setSelected([]);
    setBulk("");
  };

  const categoryItems: Record<string, string> = { all: "All categories" };
  for (const c of categories.data ?? []) categoryItems[String(c.id)] = c.name;

  const { can } = usePermissions();
  const canPublish = can("content:publish");
  const canDelete = can("content:delete");
  const bulkItems = Object.fromEntries(
    Object.entries(BULK_LABELS).filter(([value]) => (PUBLISH_ACTIONS.includes(value as BulkAction) ? canPublish : value === "delete" ? canDelete : true)),
  ) as typeof BULK_LABELS;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Blogs"
        description="Write, publish and organise articles."
        actions={
          <Button render={<Link href="/admin/blogs/new" />}>
            <FilePlus2 /> New blog
          </Button>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search blogs"
            placeholder="Search title or excerpt"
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
        <Select value={sort} onValueChange={(v) => { setSort((v ?? "updated_at") as typeof sort); resetPage(); }} items={SORT_LABELS}>
          <SelectTrigger aria-label="Sort blogs" className="w-full lg:w-48">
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
              title={bulk === "delete" ? "Delete selected blogs?" : "Apply to selected blogs?"}
              description={`This will ${bulk ? BULK_LABELS[bulk].toLowerCase() : "change"} ${selected.length} blog${selected.length === 1 ? "" : "s"}.${bulk === "delete" ? " Deleted blogs cannot be recovered." : ""} ${bulk === "unpublish" || bulk === "archive" ? " Published items are removed from the public website until they are published again." : ""}`}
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
          icon={FilePlus2}
          title={search || status !== "all" || categoryId !== "all" ? "No blogs match these filters" : "No blogs yet"}
          description="Create your first article to see it here."
          action={
            <Button render={<Link href="/admin/blogs/new" />} variant="outline">
              New blog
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
                    <TableHead>Title</TableHead>
                    <TableHead className="hidden md:table-cell">Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden lg:table-cell">Published</TableHead>
                    <TableHead className="hidden lg:table-cell">Updated</TableHead>
                    <TableHead className="w-28 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((blog) => (
                    <TableRow key={blog.id} data-state={selected.includes(blog.id) ? "selected" : undefined}>
                      <TableCell>
                        <input type="checkbox" aria-label={`Select ${blog.title}`} className="size-4 accent-primary" checked={selected.includes(blog.id)} onChange={() => toggle(blog.id)} />
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <Link href={`/admin/blogs/${blog.id}/edit`} className="block truncate font-medium hover:underline">
                          {blog.title}
                        </Link>
                        <span className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="truncate">/{blog.slug}</span>
                          {blog.isFeatured ? <Badge variant="outline">Featured</Badge> : null}
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{blog.category?.name ?? <span className="text-muted-foreground">—</span>}</TableCell>
                      <TableCell>
                        <StatusBadge status={blog.status} />
                      </TableCell>
                      <TableCell className="hidden whitespace-nowrap lg:table-cell">{formatDate(blog.publishedAt)}</TableCell>
                      <TableCell className="hidden whitespace-nowrap lg:table-cell">{formatDate(blog.updatedAt)}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${blog.title}`} render={<Link href={`/admin/blogs/${blog.id}/edit`} />}>
                            <Pencil />
                          </Button>
                          <Button variant="ghost" size="icon-sm" aria-label={`Preview ${blog.title}`} render={<Link href={`/admin/blogs/${blog.id}/preview`} />}>
                            <Eye />
                          </Button>
                          <ConfirmAction
                            trigger={
                              <Button variant="ghost" size="icon-sm" aria-label={`Duplicate ${blog.title}`}>
                                <Copy />
                              </Button>
                            }
                            title="Duplicate this blog?"
                            description="The copy is saved as a draft with a new slug."
                            confirmLabel="Duplicate"
                            onConfirm={() => actions.duplicate.mutateAsync(blog.id).then(() => undefined)}
                          />
                          {canDelete ? (
                            <ConfirmAction
                              trigger={
                                <Button variant="ghost" size="icon-sm" aria-label={`Delete ${blog.title}`} className="text-destructive hover:text-destructive">
                                  <Trash2 />
                                </Button>
                              }
                              title="Delete this blog?"
                              description={`"${blog.title}" will be permanently removed.`}
                              confirmLabel="Delete"
                              destructive
                              onConfirm={() => actions.remove.mutateAsync(blog.id).then(() => undefined)}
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
