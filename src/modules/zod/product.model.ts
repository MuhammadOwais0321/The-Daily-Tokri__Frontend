import { z } from "zod";

export const productSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Product name is required")
      .max(100, "Product name must not exceed 100 characters"),
    categoryId: z.string().uuid("Please select a valid leaf category"),
    brandId: z.string().optional(),
    supplierId: z.string().optional(),
    description: z.string().trim().optional(),
    barcode: z
      .string()
      .trim()
      .max(50, "Barcode must not exceed 50 characters")
      .optional(),
    price: z
      .number({ message: "Price is required" })
      .min(0.01, "Price must be at least 0.01")
      .max(99999999.99, "Price cannot exceed 99,999,999.99")
      .refine((val) => Math.round(val * 100) === val * 100, {
        message: "Price may have at most 2 decimal places",
      }),
    minimumOrderQuantity: z
      .number({ message: "Minimum order quantity is required" })
      .int("Must be a whole number")
      .min(1, "Minimum order quantity must be at least 1"),
    maximumOrderQuantity: z
      .number({ message: "Maximum order quantity is required" })
      .int("Must be a whole number")
      .min(1, "Maximum order quantity must be at least 1"),
    storageType: z.enum(["AMBIENT", "CHILLED", "FROZEN"]).default("AMBIENT"),
    shelfLifeDays: z
      .number()
      .int("Shelf life must be a whole number")
      .min(1, "Shelf life must be at least 1 day")
      .optional()
      .or(z.nan().transform(() => undefined)),
    unitOfMeasure: z
      .enum(["PIECE", "KG", "GRAM", "LITRE", "ML", "PACK"])
      .default("PIECE"),
    batchTracked: z.boolean().default(false),
    isActive: z.boolean().default(true),
    isVisible: z.boolean().default(true),
  })
  .refine((data) => data.maximumOrderQuantity >= data.minimumOrderQuantity, {
    path: ["maximumOrderQuantity"],
    message: "Maximum order quantity must be greater than or equal to minimum",
  });

export type ProductFormData = z.infer<typeof productSchema>;

export const productAllergenSchema = z.object({
  allergen: z
    .string()
    .trim()
    .min(1, "Allergen name is required")
    .max(50, "Allergen name must not exceed 50 characters"),
  presence: z.enum(["CONTAINS", "MAY_CONTAIN", "FREE_FROM"], {
    message: "Presence level is required",
  }),
});

export type ProductAllergenFormData = z.infer<typeof productAllergenSchema>;
