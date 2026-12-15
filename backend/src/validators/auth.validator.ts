import { z } from "zod";

export const loginSchema = z.object({
  email: z.email().max(191).transform((v) => v.toLowerCase().trim()),
  password: z.string().min(1).max(72),
});

export const profileSchema = z
  .object({
    name: z.string().trim().min(2).max(150),
    email: z.email().max(191).transform((v) => v.toLowerCase().trim()),
  })
  .partial()
  .refine((v) => v.name !== undefined || v.email !== undefined, "Nothing to update");

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1).max(72),
    newPassword: z
      .string()
      .min(12, "Use at least 12 characters")
      .max(72, "Use at most 72 characters"),
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: "New password must be different from the current password",
    path: ["newPassword"],
  });
