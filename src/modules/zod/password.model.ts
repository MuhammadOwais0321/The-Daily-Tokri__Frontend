import { z } from "zod";

/** Shared password validation matching backend bcrypt bounds (8-72 chars). */
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password cannot exceed 72 characters");
