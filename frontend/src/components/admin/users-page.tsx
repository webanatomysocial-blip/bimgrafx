"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil, Search, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useUserActions, useUsers } from "@/lib/api/hooks";
import type { UserRow } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { applyServerErrors, EmptyState, ErrorState, Field, ListPagination, LoadingRows, PageHeader } from "./common";

const ROLE_LABELS = { admin: "Admin", editor: "Editor" };
const PAGE_SIZE = 20;

const createSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters").max(150),
  email: z.email("Enter a valid email address").max(191),
  role: z.enum(["admin", "editor"]),
  password: z.string().min(12, "Use at least 12 characters").max(72, "Use at most 72 characters"),
});

const editSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters").max(150),
  email: z.email("Enter a valid email address").max(191),
  role: z.enum(["admin", "editor"]),
  isActive: z.boolean(),
  password: z.string().refine((v) => v === "" || (v.length >= 12 && v.length <= 72), "Use 12–72 characters, or leave empty"),
});

type CreateValues = z.infer<typeof createSchema>;
type EditValues = z.infer<typeof editSchema>;

function UserDialog({ user, onClose }: { user: UserRow | null; onClose: () => void }) {
  const actions = useUserActions();
  const isNew = user === null;
  const form = useForm<EditValues>({
    resolver: zodResolver(isNew ? createSchema.extend({ isActive: z.boolean() }) : editSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      role: user?.role ?? "editor",
      isActive: user?.isActive ?? true,
      password: "",
    },
  });
  const role = useWatch({ control: form.control, name: "role" });
  const [formError, setFormError] = useState<string | null>(null);
  const errors = form.formState.errors;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      if (user) {
        await actions.update.mutateAsync({
          id: user.id,
          name: values.name,
          email: values.email,
          role: values.role,
          isActive: values.isActive,
          ...(values.password ? { password: values.password } : {}),
        });
      } else {
        const { name, email, role, password } = values as CreateValues;
        await actions.create.mutateAsync({ name, email, role, password });
      }
      onClose();
    } catch (error) {
      setFormError(applyServerErrors(error, (field, e) => form.setError(field as keyof EditValues, e)) ?? "Could not save. Please try again.");
    }
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isNew ? "New user" : `Edit ${user.name}`}</DialogTitle>
          <DialogDescription>
            {isNew ? "Share the initial password with the user through a secure channel." : "Deactivating a user or resetting their password signs them out everywhere."}
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <Field label="Name" htmlFor="user-name" error={errors.name?.message}>
            <Input id="user-name" autoComplete="off" {...form.register("name")} />
          </Field>
          <Field label="Email" htmlFor="user-email" error={errors.email?.message}>
            <Input id="user-email" type="email" autoComplete="off" {...form.register("email")} />
          </Field>
          <Field label="Role" htmlFor="user-role" hint="Editors write and publish content. Admins also manage users, settings and services.">
            <Select value={role} onValueChange={(v) => form.setValue("role", (v ?? "editor") as "admin" | "editor", { shouldDirty: true })} items={ROLE_LABELS}>
              <SelectTrigger id="user-role" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="editor">Editor</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          {isNew ? (
            <Field label="Initial password" htmlFor="user-password" error={errors.password?.message} hint="At least 12 characters.">
              <Input id="user-password" type="password" autoComplete="new-password" {...form.register("password")} />
            </Field>
          ) : (
            <>
              <Field label="Reset password" htmlFor="user-password" error={errors.password?.message} hint="Leave empty to keep the current password.">
                <Input id="user-password" type="password" autoComplete="new-password" {...form.register("password")} />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="size-4 accent-primary" {...form.register("isActive")} />
                Account is active
              </label>
            </>
          )}
          {formError ? (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting || actions.create.isPending || actions.update.isPending}>
              {isNew ? "Create user" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function UsersPage() {
  const [q, setQ] = useState("");
  const search = useDebouncedValue(q.trim());
  const [role, setRole] = useState<"all" | "admin" | "editor">("all");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<{ user: UserRow | null } | null>(null);
  const list = useUsers({ page, limit: PAGE_SIZE, q: search || undefined, role: role === "all" ? undefined : role });
  const rows = list.data?.data ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Users"
        description="People who can sign in to this admin. Admins manage everything; editors write and publish content."
        actions={
          <Button onClick={() => setDialog({ user: null })}>
            <UserPlus /> Add user
          </Button>
        }
      />
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search users" placeholder="Search name or email" className="pl-8" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        <Select value={role} onValueChange={(v) => { setRole((v ?? "all") as typeof role); setPage(1); }} items={{ all: "All roles", ...ROLE_LABELS }}>
          <SelectTrigger aria-label="Filter by role" className="w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="editor">Editor</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {list.isError ? (
        <ErrorState error={list.error} onRetry={() => list.refetch()} />
      ) : list.isPending ? (
        <LoadingRows />
      ) : rows.length === 0 ? (
        <EmptyState title={search || role !== "all" ? "No users match these filters" : "No users yet"} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden md:table-cell">Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden lg:table-cell">Last sign-in</TableHead>
                    <TableHead className="w-16 text-right">Edit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.name}
                        <span className="block text-xs text-muted-foreground md:hidden">{user.email}</span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{user.email}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.isActive ? "outline" : "secondary"} className={user.isActive ? "" : "text-muted-foreground"}>
                          {user.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden whitespace-nowrap lg:table-cell">{formatDate(user.lastLoginAt, true)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon-sm" aria-label={`Edit ${user.name}`} onClick={() => setDialog({ user })}>
                          <Pencil />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <ListPagination pagination={list.data?.pagination} onPageChange={setPage} />
      {dialog ? <UserDialog key={dialog.user?.id ?? "new"} user={dialog.user} onClose={() => setDialog(null)} /> : null}
    </div>
  );
}
