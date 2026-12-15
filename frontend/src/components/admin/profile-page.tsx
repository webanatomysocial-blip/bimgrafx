"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useChangePassword, useSession, useUpdateProfile } from "@/lib/api/hooks";
import { applyServerErrors, ErrorState, Field, LoadingRows, PageHeader } from "./common";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters").max(150),
  email: z.email("Enter a valid email address").max(191),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(12, "Use at least 12 characters").max(72, "Use at most 72 characters"),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" })
  .refine((v) => v.newPassword !== v.currentPassword, { path: ["newPassword"], message: "Choose a password you have not used here before" });

type ProfileValues = z.infer<typeof profileSchema>;
type PasswordValues = z.infer<typeof passwordSchema>;

function ProfileForm({ name, email }: { name: string; email: string }) {
  const update = useUpdateProfile();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: { name, email } });
  const errors = form.formState.errors;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      const saved = await update.mutateAsync(values);
      form.reset({ name: saved.name, email: saved.email });
      toast.success("Profile updated");
    } catch (error) {
      setFormError(applyServerErrors(error, (field, e) => form.setError(field as keyof ProfileValues, e)) ?? "Could not update your profile.");
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Your details</CardTitle>
        <CardDescription>The name shows as the author on your posts.</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <Field label="Name" htmlFor="profile-name" error={errors.name?.message}>
            <Input id="profile-name" autoComplete="name" {...form.register("name")} />
          </Field>
          <Field label="Email" htmlFor="profile-email" error={errors.email?.message} hint="You sign in with this address.">
            <Input id="profile-email" type="email" autoComplete="email" {...form.register("email")} />
          </Field>
          {formError ? (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          ) : null}
          <div>
            <Button type="submit" disabled={update.isPending || !form.formState.isDirty}>
              Save details
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function PasswordForm() {
  const change = useChangePassword();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const errors = form.formState.errors;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await change.mutateAsync({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      form.reset();
      toast.success("Password changed. You are signed out of your other devices.");
    } catch (error) {
      setFormError(applyServerErrors(error, (field, e) => form.setError(field as keyof PasswordValues, e)) ?? "Could not change your password.");
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Change password</CardTitle>
        <CardDescription>Use at least 12 characters. Changing it signs you out on other devices.</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <Field label="Current password" htmlFor="current-password" error={errors.currentPassword?.message}>
            <Input id="current-password" type="password" autoComplete="current-password" {...form.register("currentPassword")} />
          </Field>
          <Field label="New password" htmlFor="new-password" error={errors.newPassword?.message}>
            <Input id="new-password" type="password" autoComplete="new-password" {...form.register("newPassword")} />
          </Field>
          <Field label="Confirm new password" htmlFor="confirm-password" error={errors.confirmPassword?.message}>
            <Input id="confirm-password" type="password" autoComplete="new-password" {...form.register("confirmPassword")} />
          </Field>
          {formError ? (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          ) : null}
          <div>
            <Button type="submit" disabled={change.isPending}>
              Change password
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function ProfilePage() {
  const session = useSession();
  if (session.isPending) return <LoadingRows rows={4} />;
  if (session.isError) return <ErrorState error={session.error} onRetry={() => session.refetch()} />;
  const { user } = session.data;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Profile" description={`Signed in as ${user.role === "admin" ? "an admin" : "an editor"}.`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileForm key={`${user.name}|${user.email}`} name={user.name} email={user.email} />
        <PasswordForm />
      </div>
    </div>
  );
}
