import { z } from "zod";
import { passwordSchema } from "./password.model";

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(1, "Full name is required").max(100, "Full name cannot exceed 100 characters"),
    email: z.string().trim().email("Invalid email address"),
    phone: z.string().trim().max(20, "Phone number cannot exceed 20 characters").optional(),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    terms: z.boolean().refine((val) => val === true, {
      message: "You must agree to the Terms of Service and Privacy Policy",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;
