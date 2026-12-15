"use client";

import { useRef, useState, type DragEvent } from "react";
import { CheckCircle2, Loader2, UploadCloud, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMediaActions } from "@/lib/api/hooks";
import type { MediaItem, UploadPurpose } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/api/client";

interface FileState {
  key: string;
  name: string;
  percent: number;
  status: "uploading" | "done" | "error";
  error?: string;
}

/**
 * Drag-and-drop and click-to-choose upload with per-file progress.
 * Files are uploaded one request at a time so each progress bar is accurate.
 */
export function UploadZone({
  purpose,
  accept,
  multiple = true,
  onUploaded,
  compact = false,
}: {
  purpose: UploadPurpose;
  accept: string;
  multiple?: boolean;
  onUploaded?: (items: MediaItem[]) => void;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<FileState[]>([]);
  const actions = useMediaActions();
  const busy = files.some((f) => f.status === "uploading");

  const update = (key: string, patch: Partial<FileState>) =>
    setFiles((prev) => prev.map((f) => (f.key === key ? { ...f, ...patch } : f)));

  const run = async (list: File[]) => {
    const picked = multiple ? list : list.slice(0, 1);
    if (picked.length === 0) return;
    const states = picked.map((file, i) => ({ key: `${Date.now()}-${i}-${file.name}`, name: file.name, percent: 0, status: "uploading" as const }));
    setFiles((prev) => [...prev, ...states]);

    const uploaded: MediaItem[] = [];
    for (let i = 0; i < picked.length; i += 1) {
      const file = picked[i];
      const key = states[i].key;
      try {
        const items = await actions.upload([file], purpose, (percent) => update(key, { percent }));
        uploaded.push(...items);
        update(key, { percent: 100, status: "done" });
      } catch (error) {
        const message = error instanceof ApiError ? error.message : "Upload failed";
        update(key, { status: "error", error: message });
      }
    }
    if (uploaded.length) onUploaded?.(uploaded);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (!busy) void run(Array.from(event.dataTransfer.files));
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/30 px-4 text-center transition-colors",
          compact ? "py-4" : "py-8",
          dragging && "border-primary bg-primary/5",
        )}
      >
        <UploadCloud className="size-6 text-muted-foreground" />
        <p className="text-sm">
          <span className="font-medium">Drag files here</span> <span className="text-muted-foreground">or</span>
        </p>
        <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={busy}>
          Choose {multiple ? "files" : "file"}
        </Button>
        <p className="text-xs text-muted-foreground">Images are optimised to WebP. Upload limits apply per file type.</p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          aria-label="Choose files to upload"
          onChange={(e) => {
            void run(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
      </div>

      {files.length > 0 ? (
        <ul className="flex flex-col gap-2" aria-live="polite">
          {files.map((f) => (
            <li key={f.key} className="flex flex-col gap-1 rounded-md border px-3 py-2 text-sm">
              <div className="flex items-center gap-2">
                {f.status === "uploading" ? <Loader2 className="size-4 animate-spin text-muted-foreground" /> : null}
                {f.status === "done" ? <CheckCircle2 className="size-4 text-emerald-600" /> : null}
                {f.status === "error" ? <XCircle className="size-4 text-destructive" /> : null}
                <span className="min-w-0 flex-1 truncate">{f.name}</span>
                <span className="tabular-nums text-xs text-muted-foreground">
                  {f.status === "error" ? "Failed" : f.status === "done" ? "Uploaded" : `${f.percent}%`}
                </span>
              </div>
              {f.status === "uploading" ? (
                <div
                  role="progressbar"
                  aria-label={`Uploading ${f.name}`}
                  aria-valuenow={f.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                >
                  <div className="h-full bg-primary transition-[width] duration-200" style={{ width: `${f.percent}%` }} />
                </div>
              ) : null}
              {f.error ? <p className="text-xs text-destructive">{f.error}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
