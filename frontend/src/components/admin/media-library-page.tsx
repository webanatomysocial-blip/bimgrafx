"use client";

import Image from "next/image";
import { useState } from "react";
import { Copy, FileText, Film, Grid2x2, ImageIcon, List, Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { ApiError } from "@/lib/api/client";
import { useMediaActions, useMediaDetail, useMediaList, usePermissions } from "@/lib/api/hooks";
import type { MediaItem, MediaType } from "@/lib/api/types";
import { formatBytes, formatDate } from "@/lib/format";
import { ConfirmAction, EmptyState, ErrorState, Field, ListPagination, LoadingRows, PageHeader } from "./common";
import { UploadZone } from "./upload-zone";

const TYPE_ICON: Record<MediaType, React.ComponentType<{ className?: string }>> = {
  image: ImageIcon,
  document: FileText,
  video: Film,
};

function MediaPreview({ item, className }: { item: MediaItem; className?: string }) {
  if (item.mediaType === "image" && item.thumbnailUrl) {
    return <Image src={item.thumbnailUrl} alt={item.altText ?? ""} fill sizes="240px" unoptimized className={className ?? "object-cover"} />;
  }
  const Icon = TYPE_ICON[item.mediaType];
  return (
    <div className="flex size-full items-center justify-center bg-muted text-muted-foreground">
      <Icon className="size-8" />
    </div>
  );
}

function EditMediaDialog({ item, onClose }: { item: MediaItem; onClose: () => void }) {
  const actions = useMediaActions();
  const [altText, setAltText] = useState(item.altText ?? "");
  const [name, setName] = useState(item.originalName);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setError(null);
    try {
      await actions.update.mutateAsync({ id: item.id, altText, originalName: name });
      toast.success("Media updated");
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit media</DialogTitle>
          <DialogDescription>Alt text describes the image for screen readers and search engines.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          {item.mediaType === "image" && item.thumbnailUrl ? (
            <div className="relative aspect-video overflow-hidden rounded-md border bg-muted">
              <Image src={item.thumbnailUrl} alt="" fill sizes="480px" unoptimized className="object-contain" />
            </div>
          ) : null}
          <Field label="File name" htmlFor="media-name">
            <Input id="media-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={255} />
          </Field>
          {item.mediaType === "image" ? (
            <Field label="Alt text" htmlFor="media-alt" hint="Leave empty only for purely decorative images.">
              <Input id="media-alt" value={altText} onChange={(e) => setAltText(e.target.value)} maxLength={255} />
            </Field>
          ) : null}
          {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => void save()} disabled={actions.update.isPending}>
            {actions.update.isPending ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DetailDialog({ id, onClose, onEdit }: { id: number; onClose: () => void; onEdit: (item: MediaItem) => void }) {
  const { can } = usePermissions();
  const detail = useMediaDetail(id);
  const actions = useMediaActions();

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(new URL(url, window.location.origin).toString());
    toast.success("Public URL copied");
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="truncate pr-6">{detail.data?.originalName ?? "Media"}</DialogTitle>
          <DialogDescription>Stored file details and usage.</DialogDescription>
        </DialogHeader>
        {detail.isPending ? (
          <LoadingRows rows={3} />
        ) : detail.isError ? (
          <ErrorState error={detail.error} onRetry={() => detail.refetch()} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="relative aspect-video overflow-hidden rounded-md border bg-muted">
              <MediaPreview item={detail.data} />
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Type</dt>
              <dd className="capitalize">{detail.data.mediaType}</dd>
              <dt className="text-muted-foreground">Dimensions</dt>
              <dd>{detail.data.width && detail.data.height ? `${detail.data.width} × ${detail.data.height}px` : "—"}</dd>
              <dt className="text-muted-foreground">Size</dt>
              <dd>
                {formatBytes(detail.data.fileSize)}
                {detail.data.originalSize ? ` (original ${formatBytes(detail.data.originalSize)})` : ""}
              </dd>
              <dt className="text-muted-foreground">Uploaded</dt>
              <dd>{formatDate(detail.data.createdAt, true)}</dd>
              <dt className="text-muted-foreground">Used in</dt>
              <dd>
                {detail.data.references.blogs + detail.data.references.projects + detail.data.references.galleries + detail.data.references.settings === 0
                  ? "Not used"
                  : `${detail.data.references.blogs} blog(s), ${detail.data.references.projects} project(s), ${detail.data.references.galleries} gallery(ies)`}
              </dd>
              <dt className="text-muted-foreground">Alt text</dt>
              <dd className="break-words">{detail.data.altText || "—"}</dd>
            </dl>
          </div>
        )}
        <DialogFooter className="flex-wrap sm:justify-between">
          <div className="flex gap-2">
            {detail.data?.url ? (
              <Button variant="outline" onClick={() => void copyUrl(detail.data!.url!)}>
                <Copy /> Copy public URL
              </Button>
            ) : null}
            {detail.data && can("media:upload") ? (
              <Button variant="outline" onClick={() => onEdit(detail.data)}>
                <Pencil /> Edit
              </Button>
            ) : null}
          </div>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
        {actions.remove.isError ? <p className="text-sm text-destructive">{actions.remove.error.message}</p> : null}
      </DialogContent>
    </Dialog>
  );
}

export function MediaLibraryPage() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [query, setQuery] = useState("");
  const debounced = useDebouncedValue(query);
  const [type, setType] = useState<"all" | MediaType>("all");
  const [sort, setSort] = useState<"created_at" | "file_size" | "original_name">("created_at");
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [showUpload, setShowUpload] = useState(false);

  const list = useMediaList({
    page,
    limit: 24,
    q: debounced || undefined,
    type,
    sort,
    order: sort === "original_name" ? "asc" : "desc",
  });
  const actions = useMediaActions();
  const { can } = usePermissions();
  const canUpload = can("media:upload");
  const canDelete = can("media:delete");

  const remove = async (item: MediaItem) => {
    try {
      await actions.remove.mutateAsync(item.id);
      toast.success("Media deleted");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete this file");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Media Library"
        description="Images, PDFs and videos stored on this server. Only images are publicly served."
        actions={
          canUpload ? (
            <Button variant={showUpload ? "secondary" : "default"} onClick={() => setShowUpload((v) => !v)}>
              {showUpload ? "Hide upload" : "Upload files"}
            </Button>
          ) : null
        }
      />

      {showUpload && canUpload ? (
        <Card className="p-4">
          <UploadPanels />
        </Card>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search file names and alt text"
            className="pl-8"
            aria-label="Search media"
          />
        </div>
        <Select value={type} onValueChange={(v) => { setType((v ?? "all") as typeof type); setPage(1); }} items={{ all: "All types", image: "Images", document: "Documents", video: "Videos" }}>
          <SelectTrigger className="w-full sm:w-40" aria-label="Filter by type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="image">Images</SelectItem>
            <SelectItem value="document">Documents</SelectItem>
            <SelectItem value="video">Videos</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => setSort((v ?? "created_at") as typeof sort)} items={{ created_at: "Newest first", file_size: "Largest first", original_name: "Name (A–Z)" }}>
          <SelectTrigger className="w-full sm:w-44" aria-label="Sort media">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="created_at">Newest first</SelectItem>
            <SelectItem value="file_size">Largest first</SelectItem>
            <SelectItem value="original_name">Name (A–Z)</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-1 rounded-md border p-0.5" role="group" aria-label="View">
          <Button variant={view === "grid" ? "secondary" : "ghost"} size="icon-sm" onClick={() => setView("grid")} aria-label="Grid view" aria-pressed={view === "grid"}>
            <Grid2x2 />
          </Button>
          <Button variant={view === "list" ? "secondary" : "ghost"} size="icon-sm" onClick={() => setView("list")} aria-label="List view" aria-pressed={view === "list"}>
            <List />
          </Button>
        </div>
      </div>

      {list.isPending ? (
        <LoadingRows rows={6} />
      ) : list.isError ? (
        <ErrorState error={list.error} onRetry={() => list.refetch()} />
      ) : list.data.data.length === 0 ? (
        <EmptyState icon={ImageIcon} title="No media yet" description="Upload images, PDFs or videos to get started." action={canUpload ? <Button onClick={() => setShowUpload(true)}>Upload files</Button> : undefined} />
      ) : view === "grid" ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {list.data.data.map((item) => (
            <li key={item.id} className="group flex flex-col overflow-hidden rounded-lg border bg-background">
              <button type="button" onClick={() => setDetailId(item.id)} className="relative aspect-square bg-muted/40 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                <MediaPreview item={item} />
              </button>
              <div className="flex flex-col gap-1 p-2.5">
                <span className="truncate text-xs font-medium" title={item.originalName}>
                  {item.originalName}
                </span>
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{formatBytes(item.fileSize)}</span>
                  {item.usageCount ? <Badge variant="secondary">In use</Badge> : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">File</th>
                <th className="px-3 py-2 font-medium">Type</th>
                <th className="px-3 py-2 font-medium">Size</th>
                <th className="px-3 py-2 font-medium">Uploaded</th>
                <th className="px-3 py-2 font-medium">Usage</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.data.data.map((item) => (
                <tr key={item.id} className="border-t hover:bg-muted/30">
                  <td className="px-3 py-2">
                    <button type="button" onClick={() => setDetailId(item.id)} className="max-w-xs truncate text-left font-medium hover:underline">
                      {item.originalName}
                    </button>
                  </td>
                  <td className="px-3 py-2 capitalize">{item.mediaType}</td>
                  <td className="px-3 py-2 tabular-nums">{formatBytes(item.fileSize)}</td>
                  <td className="px-3 py-2">{formatDate(item.createdAt)}</td>
                  <td className="px-3 py-2">{item.usageCount ? `${item.usageCount} use(s)` : "Unused"}</td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-1">
                      {item.url ? (
                        <Button variant="ghost" size="icon-sm" aria-label="Copy public URL" onClick={() => void navigator.clipboard.writeText(new URL(item.url!, window.location.origin).toString()).then(() => toast.success("URL copied"))}>
                          <Copy />
                        </Button>
                      ) : null}
                      {canUpload ? (
                        <Button variant="ghost" size="icon-sm" aria-label="Edit media" onClick={() => setEditing(item)}>
                          <Pencil />
                        </Button>
                      ) : null}
                      {canDelete ? (
                      <ConfirmAction
                        trigger={
                          <Button variant="ghost" size="icon-sm" aria-label="Delete media">
                            <Trash2 />
                          </Button>
                        }
                        title="Delete this file?"
                        description={item.usageCount ? "This file is in use and cannot be deleted until it is removed from all content." : "The file and its generated variants will be removed from the server. This cannot be undone."}
                        confirmLabel="Delete file"
                        destructive
                        disabled={item.usageCount > 0}
                        onConfirm={() => remove(item)}
                      />
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {list.data ? <ListPagination pagination={list.data.pagination} onPageChange={setPage} /> : null}

      {detailId !== null ? <DetailDialog id={detailId} onClose={() => setDetailId(null)} onEdit={(item) => { setDetailId(null); setEditing(item); }} /> : null}
      {editing ? <EditMediaDialog item={editing} onClose={() => setEditing(null)} /> : null}
    </div>
  );
}

function UploadPanels() {
  // Each panel uploads for its own purpose so files land in the right folder.
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Blog images</span>
        <UploadZone purpose="blog" accept="image/jpeg,image/png,image/webp,image/gif" compact />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Portfolio images</span>
        <UploadZone purpose="portfolio" accept="image/jpeg,image/png,image/webp,image/gif" compact />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Documents &amp; videos</span>
        <UploadZone purpose="document" accept="application/pdf" compact />
        <UploadZone purpose="video" accept="video/mp4,video/webm" compact />
      </div>
    </div>
  );
}
