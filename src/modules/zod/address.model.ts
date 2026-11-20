import { z } from "zod";

export const addressSchema = z.object({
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
  latitude: z
    .number({ message: "Latitude is required" })
    .min(-90, "Latitude must be between -90 and 90")
    .max(90, "Latitude must be between -90 and 90"),
  longitude: z
    .number({ message: "Longitude is required" })
    .min(-180, "Longitude must be between -180 and 180")
    .max(180, "Longitude must be between -180 and 180"),
  buildingType: z
    .string()
    .trim()
    .max(50, "Building type must not exceed 50 characters")
    .optional(),
  label: z.enum(["HOME", "WORK", "OTHER"]).default("HOME"),
  isDefault: z.boolean().default(false),
});

export type AddressFormData = z.infer<typeof addressSchema>;
