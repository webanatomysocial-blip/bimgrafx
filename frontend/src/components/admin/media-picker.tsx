"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageIcon, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMediaList } from "@/lib/api/hooks";
import type { MediaItem, UploadPurpose } from "@/lib/api/types";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";
import { EmptyState, ErrorState, LoadingRows } from "./common";
import { UploadZone } from "./upload-zone";

const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

/** Picks an image from the media library (or uploads a new one). Used by the blog and portfolio editors. */
export function MediaPickerDialog({
  open,
  onOpenChange,
  onSelect,
  purpose,
  title = "Choose an image",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (item: MediaItem) => void;
  purpose: UploadPurpose;
  title?: string;
}) {
  const [tab, setTab] = useState<"library" | "upload">("library");
  const [query, setQuery] = useState("");
  const debounced = useDebouncedValue(query);
  const list = useMediaList({ page: 1, limit: 60, q: debounced || undefined, type: "image", sort: "created_at", order: "desc" });

  const choose = (item: MediaItem) => {
    onSelect(item);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Images are stored on this server and optimised automatically.</DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={(value) => setTab(value as "library" | "upload")}>
          <TabsList>
            <TabsTrigger value="library">Library</TabsTrigger>
            <TabsTrigger value="upload">Upload</TabsTrigger>
          </TabsList>

          <TabsContent value="library" className="mt-3 flex flex-col gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by file name or alt text" className="pl-8" aria-label="Search images" />
            </div>
            {list.isPending ? (
              <LoadingRows rows={3} />
            ) : list.isError ? (
              <ErrorState error={list.error} onRetry={() => list.refetch()} />
            ) : list.data.data.length === 0 ? (
              <EmptyState icon={ImageIcon} title="No images found" description="Upload an image to use it here." />
            ) : (
              <div className="grid max-h-[55vh] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-4">
                {list.data.data.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => choose(item)}
                    className="group relative overflow-hidden rounded-md border bg-muted/30 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <div className="relative aspect-square">
                      {item.thumbnailUrl ? (
                        <Image src={item.thumbnailUrl} alt={item.altText ?? ""} fill sizes="200px" unoptimized className="object-cover transition-transform group-hover:scale-[1.02]" />
                      ) : null}
                    </div>
                    <div className="truncate border-t bg-background px-2 py-1.5 text-xs">{item.originalName}</div>
                  </button>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="upload" className={cn("mt-3")}>
            <UploadZone
              purpose={purpose}
              accept={IMAGE_ACCEPT}
              onUploaded={() => setTab("library")}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
