import { z } from "zod";

export const categorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Category name is required")
      .max(100, "Category name must not exceed 100 characters"),
    description: z
      .string()
      .trim()
      .max(500, "Category description must not exceed 500 characters")
      .optional(),
    parentId: z.string().optional(),
    bestCategory: z.boolean().default(false),
    isActive: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    if (data.parentId && data.bestCategory) {
      ctx.addIssue({
        code: "custom",
        path: ["bestCategory"],
        message: "Only top-level categories can be marked as featured (best category)",
      });
    }
  });

export type CategoryFormData = z.infer<typeof categorySchema>;
