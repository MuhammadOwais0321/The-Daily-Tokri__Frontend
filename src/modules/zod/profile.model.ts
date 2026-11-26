import { z } from "zod";
import { passwordSchema } from "./password.model";

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must not exceed 100 characters"),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number must not exceed 20 characters")
    .optional(),
});

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
    confirmNewPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "New passwords do not match",
    path: ["confirmNewPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

export const deleteAccountSchema = z
  .object({
    confirmText: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    if (data.confirmText !== "DELETE") {
      ctx.addIssue({
        code: "custom",
        path: ["confirmText"],
        message: 'Type "DELETE" to confirm account deletion',
      });
    }
  });

export type DeleteAccountFormData = z.infer<typeof deleteAccountSchema>;
