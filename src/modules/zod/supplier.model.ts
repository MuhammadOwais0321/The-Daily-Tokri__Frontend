import { z } from "zod";

export const supplierSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Supplier name is required")
    .max(100, "Supplier name must not exceed 100 characters"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please provide a valid email address")
    .max(255, "Email must not exceed 255 characters"),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .max(20, "Phone number must not exceed 20 characters"),
  contactPerson: z
    .string()
    .trim()
    .max(100, "Contact person name must not exceed 100 characters")
    .optional(),
  address: z
    .string()
    .trim()
    .max(255, "Address must not exceed 255 characters")
    .optional(),
  isActive: z.boolean().default(true),
});

export type SupplierFormData = z.infer<typeof supplierSchema>;
