"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import Placeholder from "@tiptap/extension-placeholder";
import { CharacterCount } from "@tiptap/extensions";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Columns3,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  Quote,
  Redo2,
  Rows3,
  SquareCode,
  Strikethrough,
  Table as TableIcon,
  Trash2,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MediaItem, UploadPurpose } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { MediaPickerDialog } from "./media-picker";

const WORDS_PER_MINUTE = 200;

function ToolButton({ label, active, disabled, onClick, children }: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Button
      type="button"
      variant={active ? "secondary" : "ghost"}
      size="icon-sm"
      aria-label={label}
      aria-pressed={active === undefined ? undefined : active}
      title={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

function Divider() {
  return <div className="mx-1 h-5 w-px bg-border" aria-hidden />;
}

function LinkDialog({ open, onOpenChange, editor }: { open: boolean; onOpenChange: (open: boolean) => void; editor: Editor }) {
  const current = (editor.getAttributes("link").href as string | undefined) ?? "";
  const [url, setUrl] = useState(current);
  const [error, setError] = useState<string | null>(null);

  const apply = () => {
    const value = url.trim();
    if (value === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) {
      editor.chain().focus().extendMarkRange("link").setLink({ href: value }).run();
    } else {
      setError("Links must start with https://, http://, mailto: or tel:");
      return;
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Link</DialogTitle>
          <DialogDescription>Leave the field empty to remove the link.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Label htmlFor="rte-link">URL</Label>
          <Input
            id="rte-link"
            value={url}
            placeholder="https://example.com"
            onChange={(e) => {
              setUrl(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                apply();
              }
            }}
          />
          {error ? <p role="alert" className="text-xs text-destructive">{error}</p> : null}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={apply}>Apply</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Tiptap rich-text editor. The value is HTML: the server sanitises it on save, and the public site
 * renders it directly. The editor loads client-side only (immediatelyRender: false) so SSR does not mismatch.
 */
export function RichTextEditor({
  value,
  onChange,
  purpose,
  placeholder = "Start writing…",
  minHeight = 420,
}: {
  value: string;
  onChange: (html: string) => void;
  purpose: UploadPurpose;
  placeholder?: string;
  minHeight?: number;
}) {
  const [fullscreen, setFullscreen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4, 5, 6] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { rel: "noopener noreferrer nofollow", target: null } },
      }),
      Image.configure({ allowBase64: false, HTMLAttributes: { loading: "lazy", decoding: "async" } }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({ placeholder }),
      CharacterCount,
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "rte-content prose-admin min-h-full px-6 py-5 outline-none",
        "aria-label": "Rich text editor",
        role: "textbox",
        "aria-multiline": "true",
      },
    },
    onUpdate: ({ editor: instance }) => onChange(instance.getHTML()),
  });

  // Keep the editor in sync when the parent loads or resets the value, without echoing our own changes.
  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) editor.commands.setContent(value, { emitUpdate: false });
  }, [value, editor]);

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      if (!e) return null;
      return {
        words: e.storage.characterCount.words() as number,
        chars: e.storage.characterCount.characters() as number,
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        underline: e.isActive("underline"),
        strike: e.isActive("strike"),
        bullet: e.isActive("bulletList"),
        ordered: e.isActive("orderedList"),
        blockquote: e.isActive("blockquote"),
        codeBlock: e.isActive("codeBlock"),
        code: e.isActive("code"),
        link: e.isActive("link"),
        inTable: e.isActive("table"),
        heading: ([2, 3, 4, 5, 6].find((level) => e.isActive("heading", { level })) ?? 0) as number,
        align: (["left", "center", "right", "justify"] as const).find((a) => e.isActive({ textAlign: a })) ?? "left",
      };
    },
  });

  const words = state?.words ?? 0;
  const readingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));

  const insertImage = (item: MediaItem) => {
    if (!editor || !item.url) return;
    editor.chain().focus().setImage({ src: item.url, alt: item.altText ?? "" }).run();
  };

  const toolbar = useMemo(() => {
    if (!editor || !state) return null;
    const chain = () => editor.chain().focus();
    return (
      <div className="flex flex-wrap items-center gap-0.5 border-b bg-muted/40 px-2 py-1.5" role="toolbar" aria-label="Text formatting">
        <ToolButton label="Undo" disabled={!state.canUndo} onClick={() => chain().undo().run()}>
          <Undo2 />
        </ToolButton>
        <ToolButton label="Redo" disabled={!state.canRedo} onClick={() => chain().redo().run()}>
          <Redo2 />
        </ToolButton>
        <Divider />
        <label className="sr-only" htmlFor="rte-heading">
          Heading level
        </label>
        <select
          id="rte-heading"
          value={state.heading}
          onChange={(e) => {
            const level = Number(e.target.value);
            if (level === 0) chain().setParagraph().run();
            else chain().toggleHeading({ level: level as 2 | 3 | 4 | 5 | 6 }).run();
          }}
          className="h-8 rounded-md border bg-background px-2 text-sm"
        >
          <option value={0}>Paragraph</option>
          <option value={2}>Heading 2</option>
          <option value={3}>Heading 3</option>
          <option value={4}>Heading 4</option>
          <option value={5}>Heading 5</option>
          <option value={6}>Heading 6</option>
        </select>
        <Divider />
        <ToolButton label="Bold" active={state.bold} onClick={() => chain().toggleBold().run()}>
          <Bold />
        </ToolButton>
        <ToolButton label="Italic" active={state.italic} onClick={() => chain().toggleItalic().run()}>
          <Italic />
        </ToolButton>
        <ToolButton label="Underline" active={state.underline} onClick={() => chain().toggleUnderline().run()}>
          <UnderlineIcon />
        </ToolButton>
        <ToolButton label="Strikethrough" active={state.strike} onClick={() => chain().toggleStrike().run()}>
          <Strikethrough />
        </ToolButton>
        <ToolButton label="Inline code" active={state.code} onClick={() => chain().toggleCode().run()}>
          <Code />
        </ToolButton>
        <Divider />
        <ToolButton label="Align left" active={state.align === "left"} onClick={() => chain().setTextAlign("left").run()}>
          <AlignLeft />
        </ToolButton>
        <ToolButton label="Align centre" active={state.align === "center"} onClick={() => chain().setTextAlign("center").run()}>
          <AlignCenter />
        </ToolButton>
        <ToolButton label="Align right" active={state.align === "right"} onClick={() => chain().setTextAlign("right").run()}>
          <AlignRight />
        </ToolButton>
        <ToolButton label="Justify" active={state.align === "justify"} onClick={() => chain().setTextAlign("justify").run()}>
          <AlignJustify />
        </ToolButton>
        <Divider />
        <ToolButton label="Bulleted list" active={state.bullet} onClick={() => chain().toggleBulletList().run()}>
          <List />
        </ToolButton>
        <ToolButton label="Numbered list" active={state.ordered} onClick={() => chain().toggleOrderedList().run()}>
          <ListOrdered />
        </ToolButton>
        <ToolButton label="Blockquote" active={state.blockquote} onClick={() => chain().toggleBlockquote().run()}>
          <Quote />
        </ToolButton>
        <ToolButton label="Code block" active={state.codeBlock} onClick={() => chain().toggleCodeBlock().run()}>
          <SquareCode />
        </ToolButton>
        <ToolButton label="Horizontal rule" onClick={() => chain().setHorizontalRule().run()}>
          <Minus />
        </ToolButton>
        <Divider />
        <ToolButton label="Link" active={state.link} onClick={() => setLinkOpen(true)}>
          <LinkIcon />
        </ToolButton>
        <ToolButton label="Insert image from library" onClick={() => setImageOpen(true)}>
          <ImageIcon />
        </ToolButton>
        <ToolButton label="Insert table" active={state.inTable} onClick={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
          <TableIcon />
        </ToolButton>
        {state.inTable ? (
          <>
            <ToolButton label="Add row below" onClick={() => chain().addRowAfter().run()}>
              <Rows3 />
            </ToolButton>
            <ToolButton label="Add column after" onClick={() => chain().addColumnAfter().run()}>
              <Columns3 />
            </ToolButton>
            <ToolButton label="Delete table" onClick={() => chain().deleteTable().run()}>
              <Trash2 />
            </ToolButton>
          </>
        ) : null}
        <div className="ml-auto flex items-center gap-1">
          <ToolButton label={fullscreen ? "Exit fullscreen" : "Fullscreen"} onClick={() => setFullscreen((v) => !v)}>
            {fullscreen ? <Minimize2 /> : <Maximize2 />}
          </ToolButton>
        </div>
      </div>
    );
    // state is a fresh object on each transaction; the toolbar intentionally re-renders with it.
  }, [editor, state, fullscreen]);

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-lg border bg-background", fullscreen && "fixed inset-0 z-50 rounded-none")}>
      {toolbar}
      <div className={cn("relative flex-1 overflow-y-auto", fullscreen ? "h-full" : "")} style={fullscreen ? undefined : { minHeight }}>
        {editor ? <EditorContent editor={editor} className="h-full" /> : <div className="p-6 text-sm text-muted-foreground">Loading editor…</div>}
      </div>
      <div className="flex items-center justify-between border-t bg-muted/30 px-4 py-2 text-xs text-muted-foreground" aria-live="polite">
        <span>
          {words.toLocaleString()} word{words === 1 ? "" : "s"} · {readingMinutes} min read
        </span>
        <span>Tables, images and links are sanitised on save.</span>
      </div>

      {editor ? <LinkDialog open={linkOpen} onOpenChange={setLinkOpen} editor={editor} /> : null}
      <MediaPickerDialog open={imageOpen} onOpenChange={setImageOpen} onSelect={insertImage} purpose={purpose} title="Insert image" />
    </div>
  );
}
