import { z } from "zod";

/** Returns today's date as `YYYY-MM-DD` in local time for `<input type="date" min={...} />`. */
export function getTodayDateInputValue(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isTodayOrFutureDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return value >= getTodayDateInputValue();
}

export const createInventorySchema = z.object({
  productId: z.string().uuid("Please select a product"),
  qtyOnHand: z
    .number({ message: "Initial quantity is required" })
    .int("Quantity must be a whole number")
    .min(0, "Quantity cannot be negative"),
  lowStockThreshold: z
    .number({ message: "Threshold is required" })
    .int("Threshold must be a whole number")
    .min(0, "Threshold cannot be negative")
    .default(10),
  expiryDate: z.string().optional(),
});

export type CreateInventoryFormData = z.infer<typeof createInventorySchema>;

export const adjustInventorySchema = z
  .object({
    batchId: z.string().optional(),
    quantity: z
      .number({ message: "Adjustment quantity is required" })
      .int("Quantity must be a whole number")
      .refine((val) => val !== 0, { message: "Quantity cannot be zero" }),
    reason: z.enum([
      "RESTOCK",
      "RECOUNT",
      "MANUAL_CORRECTION",
      "DAMAGE",
      "RETURN_TO_SUPPLIER",
    ]),
    note: z
      .string()
      .trim()
      .max(500, "Note must not exceed 500 characters")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (
      (data.reason === "DAMAGE" || data.reason === "RETURN_TO_SUPPLIER") &&
      data.quantity > 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["quantity"],
        message: "Quantity must be negative for Damage or Return to Supplier",
      });
    }
  });

export type AdjustInventoryFormData = z.infer<typeof adjustInventorySchema>;

export const updateThresholdSchema = z.object({
  lowStockThreshold: z
    .number({ message: "Threshold is required" })
    .int("Threshold must be a whole number")
    .min(0, "Threshold cannot be negative"),
});

export type UpdateThresholdFormData = z.infer<typeof updateThresholdSchema>;

export const updateBatchExpirySchema = z.object({
  expiryDate: z
    .string()
    .min(1, "Expiry date is required")
    .refine(isTodayOrFutureDateString, {
      message: "Expiry date must be today or a future date",
    }),
});

export type UpdateBatchExpiryFormData = z.infer<typeof updateBatchExpirySchema>;

export const addInventoryBatchSchema = z.object({
  qtyOnHand: z
    .number({ message: "Batch quantity is required" })
    .int("Quantity must be a whole number")
    .min(1, "Batch quantity must be at least 1"),
  expiryDate: z
    .string()
    .min(1, "Expiry date is required")
    .refine(isTodayOrFutureDateString, {
      message: "Expiry date must be today or a future date",
    }),
  note: z
    .string()
    .trim()
    .max(500, "Note must not exceed 500 characters")
    .optional(),
});

export type AddInventoryBatchFormData = z.infer<typeof addInventoryBatchSchema>;
