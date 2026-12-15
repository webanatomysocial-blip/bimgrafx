"use client";

import Image from "next/image";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ImageRef } from "@/lib/api/types";

/** Preview of a picked image with replace and remove actions. Used by the blog and portfolio forms. */
export function ImageSlot({ image, onChoose, onRemove }: { image: ImageRef | null; onChoose: () => void; onRemove: () => void }) {
  return (
    <div className="flex flex-col gap-2">
      {image?.thumbnailUrl ? (
        <div className="relative aspect-video overflow-hidden rounded-md border bg-muted">
          <Image src={image.thumbnailUrl} alt={image.altText ?? ""} fill sizes="300px" unoptimized className="object-cover" />
        </div>
      ) : (
        <div className="flex aspect-video items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground">No image selected</div>
      )}
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onChoose}>
          <ImagePlus /> {image ? "Replace" : "Choose image"}
        </Button>
        {image ? (
          <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
            <X /> Remove
          </Button>
        ) : null}
      </div>
    </div>
  );
}
