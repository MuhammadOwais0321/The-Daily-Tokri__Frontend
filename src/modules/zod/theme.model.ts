import { z } from "zod";

export const updateThemeSchema = z.object({
  activeTheme: z
    .string()
    .trim()
    .min(1, "Theme identifier is required")
    .max(50, "Theme identifier must not exceed 50 characters")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Theme identifier may only contain letters, numbers, hyphens, and underscores",
    ),
});

export type UpdateThemeFormData = z.infer<typeof updateThemeSchema>;
