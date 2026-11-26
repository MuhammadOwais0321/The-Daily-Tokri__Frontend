import { z } from "zod";

export const inlineShippingAddressSchema = z.object({
  addressLine: z
    .string()
    .trim()
    .min(1, "Address line is required")
    .max(100, "Address line must not exceed 100 characters"),
  city: z
    .string()
    .trim()
    .min(1, "City is required")
    .max(30, "City must not exceed 30 characters"),
  county: z
    .string()
    .trim()
    .min(1, "County is required")
    .max(30, "County must not exceed 30 characters"),
  postcode: z
    .string()
    .trim()
    .min(1, "Postcode is required")
    .max(20, "Postcode must not exceed 20 characters"),
});

export const checkoutSchema = z
  .object({
    deliveryType: z.enum(["DELIVERY", "PICKUP"]),
    addressMode: z.enum(["saved", "inline"]),
    addressId: z.string().optional(),
    shippingAddress: z
      .object({
        addressLine: z.string().trim().max(100),
        city: z.string().trim().max(30),
        county: z.string().trim().max(30),
        postcode: z.string().trim().max(20),
      })
      .optional(),
    pickupScheduledAt: z.string().optional(),
    customerNotes: z
      .string()
      .trim()
      .max(500, "Customer notes must not exceed 500 characters")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryType === "DELIVERY") {
      if (data.addressMode === "saved") {
        const id = data.addressId?.trim() ?? "";
        if (!id || !z.string().uuid().safeParse(id).success) {
          ctx.addIssue({
            code: "custom",
            path: ["addressId"],
            message: "Please select a saved delivery address",
          });
        }
      } else {
        const parsed = inlineShippingAddressSchema.safeParse(
          data.shippingAddress ?? {},
        );
        if (!parsed.success) {
          for (const issue of parsed.error.issues) {
            ctx.addIssue({
              code: "custom",
              path: ["shippingAddress", ...issue.path],
              message: issue.message,
            });
          }
        }
      }
    }

    if (data.deliveryType === "PICKUP") {
      const raw = data.pickupScheduledAt?.trim() ?? "";
      if (!raw) {
        ctx.addIssue({
          code: "custom",
          path: ["pickupScheduledAt"],
          message: "Please choose a pickup date and time",
        });
        return;
      }

      const timestamp = new Date(raw).getTime();
      if (Number.isNaN(timestamp)) {
        ctx.addIssue({
          code: "custom",
          path: ["pickupScheduledAt"],
          message: "Please enter a valid pickup date and time",
        });
      } else if (timestamp <= Date.now()) {
        ctx.addIssue({
          code: "custom",
          path: ["pickupScheduledAt"],
          message: "Pickup time must be in the future",
        });
      }
    }
  });

export type CheckoutFormData = z.infer<typeof checkoutSchema>;

export const cancelOrderSchema = z
  .object({
    reason: z.enum([
      "CHANGED_MIND",
      "ORDERED_BY_MISTAKE",
      "FOUND_BETTER_PRICE",
      "DELIVERY_TOO_LONG",
      "OTHER",
    ]),
    note: z
      .string()
      .trim()
      .max(500, "Cancellation note must not exceed 500 characters")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.reason === "OTHER" && !data.note?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["note"],
        message: "Please provide a reason note when selecting Other",
      });
    }
  });

export type CancelOrderFormData = z.infer<typeof cancelOrderSchema>;

export const adminCancelOrderSchema = z
  .object({
    reason: z.enum([
      "CUSTOMER_REQUEST",
      "OUT_OF_STOCK",
      "PAYMENT_ISSUE",
      "OTHER",
    ]),
    note: z
      .string()
      .trim()
      .max(500, "Cancellation note must not exceed 500 characters")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.reason === "OTHER" && !data.note?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["note"],
        message: "Please provide a reason note when selecting Other",
      });
    }
  });

export type AdminCancelOrderFormData = z.infer<typeof adminCancelOrderSchema>;
