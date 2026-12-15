"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { usePermissions, useTaxonomy, useTaxonomyActions, useTaxonomyOptions } from "@/lib/api/hooks";
import type { TaxonomyItem, TaxonomyKind } from "@/lib/api/types";
import { applyServerErrors, EmptyState, ErrorState, Field, ListPagination, LoadingRows, PageHeader } from "./common";

const PAGE_SIZE = 20;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const schema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(150, "Names must be 150 characters or fewer"),
  slug: z.string().trim().max(191).refine((v) => v === "" || SLUG_PATTERN.test(v), "Use lowercase letters, numbers and single hyphens"),
  displayOrder: z.number().int("Enter a whole number").min(0, "Must be 0 or more").max(100000),
});
type FormValues = z.infer<typeof schema>;

function TaxonomyDialog({
  open,
  onOpenChange,
  kind,
  item,
  orderable,
  singular,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kind: TaxonomyKind;
  item: TaxonomyItem | null;
  orderable: boolean;
  singular: string;
}) {
  const actions = useTaxonomyActions(kind);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: item?.name ?? "", slug: item?.slug ?? "", displayOrder: item?.displayOrder ?? 0 },
  });
  const errors = form.formState.errors;
  const [formError, setFormError] = useState<string | null>(null);

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    const body = {
      name: values.name,
      // Empty slug: the server generates one on create. On edit it keeps the current slug.
      ...(values.slug ? { slug: values.slug } : item ? {} : { slug: null }),
      ...(orderable ? { displayOrder: values.displayOrder } : {}),
    };
    try {
      if (item) await actions.update.mutateAsync({ id: item.id, ...body });
      else await actions.create.mutateAsync(body);
      onOpenChange(false);
    } catch (error) {
      setFormError(applyServerErrors(error, (field, e) => form.setError(field as keyof FormValues, e)) ?? "Could not save. Please try again.");
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{item ? `Edit ${singular.toLowerCase()}` : `New ${singular.toLowerCase()}`}</DialogTitle>
          <DialogDescription>{item ? "Changing the slug changes the public filter link." : "The slug is generated from the name if left empty."}</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <Field label="Name" htmlFor="tax-name" error={errors.name?.message}>
            <Input id="tax-name" autoFocus {...form.register("name")} aria-invalid={!!errors.name} />
          </Field>
          <Field label="Slug" htmlFor="tax-slug" error={errors.slug?.message}>
            <Input id="tax-slug" placeholder="generated from name" {...form.register("slug")} aria-invalid={!!errors.slug} />
          </Field>
          {orderable ? (
            <Field label="Display order" htmlFor="tax-order" error={errors.displayOrder?.message} hint="Lower numbers appear first.">
              <Input id="tax-order" type="number" step={1} min={0} {...form.register("displayOrder", { valueAsNumber: true })} />
            </Field>
          ) : null}
          {formError ? (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting || actions.create.isPending || actions.update.isPending}>
              {item ? "Save" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Deleting an item in use requires choosing where its content moves to. */
function DeleteTaxonomyDialog({
  item,
  kind,
  singular,
  onClose,
}: {
  item: TaxonomyItem | null;
  kind: TaxonomyKind;
  singular: string;
  onClose: () => void;
}) {
  const actions = useTaxonomyActions(kind);
  const options = useTaxonomyOptions(kind);
  const [reassignTo, setReassignTo] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const inUse = (item?.usageCount ?? 0) > 0;
  const choices = (options.data ?? []).filter((o) => o.id !== item?.id);
  const itemsMap: Record<string, string> = {};
  for (const c of choices) itemsMap[String(c.id)] = c.name;

  const confirm = async () => {
    if (!item) return;
    setError(null);
    try {
      await actions.remove.mutateAsync({ id: item.id, reassignTo: reassignTo ? Number(reassignTo) : undefined });
      setReassignTo("");
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete.");
    }
  };

  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{item?.name}”?</DialogTitle>
          <DialogDescription>
            {inUse
              ? `${item?.usageCount} item${item?.usageCount === 1 ? " is" : "s are"} using this ${singular.toLowerCase()}. Choose where they should move.`
              : `This ${singular.toLowerCase()} is not used anywhere and can be deleted.`}
          </DialogDescription>
        </DialogHeader>
        {inUse ? (
          <Field label="Move items to" htmlFor="reassign-to">
            <Select value={reassignTo} onValueChange={(v) => setReassignTo(v ?? "")} items={itemsMap}>
              <SelectTrigger id="reassign-to" className="w-full">
                <SelectValue placeholder="Choose a replacement" />
              </SelectTrigger>
              <SelectContent>
                {choices.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        ) : null}
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" disabled={(inUse && !reassignTo) || actions.remove.isPending} onClick={confirm}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TaxonomyManager({
  kind,
  title,
  singular,
  description,
  orderable = false,
  usedBy,
  embedded = false,
}: {
  kind: TaxonomyKind;
  title: string;
  singular: string;
  description: string;
  orderable?: boolean;
  usedBy: string;
  /** Inside the Categories page, which already has the page h1. */
  embedded?: boolean;
}) {
  const [q, setQ] = useState("");
  const search = useDebouncedValue(q.trim());
  const [page, setPage] = useState(1);
  const list = useTaxonomy(kind, { page, limit: PAGE_SIZE, q: search || undefined });
  const [dialog, setDialog] = useState<{ item: TaxonomyItem | null } | null>(null);
  const [deleting, setDeleting] = useState<TaxonomyItem | null>(null);
  const rows = list.data?.data ?? [];
  const { can } = usePermissions();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        level={embedded ? 2 : 1}
        title={title}
        description={description}
        actions={
          can("taxonomy:write") ? (
            <Button onClick={() => setDialog({ item: null })}>
              <Plus /> Add {singular.toLowerCase()}
            </Button>
          ) : null
        }
      />

      <div className="relative w-full sm:max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label={`Search ${title.toLowerCase()}`}
          placeholder="Search by name"
          className="pl-8"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {list.isError ? (
        <ErrorState error={list.error} onRetry={() => list.refetch()} />
      ) : list.isPending ? (
        <LoadingRows rows={4} />
      ) : rows.length === 0 ? (
        <EmptyState title={search ? "No matches" : `No ${title.toLowerCase()} yet`} description={search ? undefined : `Add a ${singular.toLowerCase()} to start organising content.`} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden sm:table-cell">Slug</TableHead>
                  <TableHead>{usedBy}</TableHead>
                  {orderable ? <TableHead className="hidden sm:table-cell">Order</TableHead> : null}
                  <TableHead className="w-24 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">{item.slug}</TableCell>
                    <TableCell className="tabular-nums">{item.usageCount}</TableCell>
                    {orderable ? <TableCell className="hidden tabular-nums sm:table-cell">{item.displayOrder ?? 0}</TableCell> : null}
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        {can("taxonomy:write") ? (
                          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${item.name}`} onClick={() => setDialog({ item })}>
                            <Pencil />
                          </Button>
                        ) : null}
                        {can("taxonomy:delete") ? (
                          <Button variant="ghost" size="icon-sm" aria-label={`Delete ${item.name}`} className="text-destructive hover:text-destructive" onClick={() => setDeleting(item)}>
                            <Trash2 />
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <ListPagination pagination={list.data?.pagination} onPageChange={setPage} />

      {dialog ? (
        <TaxonomyDialog
          key={dialog.item?.id ?? "new"}
          open
          onOpenChange={(open) => !open && setDialog(null)}
          kind={kind}
          item={dialog.item}
          orderable={orderable}
          singular={singular}
        />
      ) : null}
      <DeleteTaxonomyDialog item={deleting} kind={kind} singular={singular} onClose={() => setDeleting(null)} />
    </div>
  );
}

export function CategoriesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Categories" description="Separate categories for blog posts and portfolio projects." />
      <Tabs defaultValue="blog-category">
        <TabsList>
          <TabsTrigger value="blog-category">Blog categories</TabsTrigger>
          <TabsTrigger value="project-category">Portfolio categories</TabsTrigger>
        </TabsList>
        <TabsContent value="blog-category" className="pt-4">
          <TaxonomyManager embedded kind="blog-category" title="Blog categories" singular="Category" description="Used to group blog posts." usedBy="Posts" />
        </TabsContent>
        <TabsContent value="project-category" className="pt-4">
          <TaxonomyManager embedded kind="project-category" title="Portfolio categories" singular="Category" description="Used to group portfolio projects." usedBy="Projects" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
