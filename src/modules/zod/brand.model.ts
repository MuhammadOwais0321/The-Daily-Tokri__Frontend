import { z } from "zod";

export const brandSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Brand name is required")
    .max(100, "Brand name must not exceed 100 characters"),
  isActive: z.boolean().default(true),
});

export type BrandFormData = z.infer<typeof brandSchema>;
