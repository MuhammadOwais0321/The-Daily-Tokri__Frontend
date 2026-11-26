import { z } from "zod";

export const reviewFormSchema = z.object({
  rating: z
    .number({ message: "Please select a rating" })
    .int()
    .min(1, "Rating must be at least 1 star")
    .max(5, "Rating cannot exceed 5 stars"),
  comment: z
    .string()
    .trim()
    .max(1000, "Comment cannot exceed 1000 characters")
    .optional(),
});

export type ReviewFormData = z.infer<typeof reviewFormSchema>;

export const adminModerateReviewSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  adminReply: z
    .string()
    .trim()
    .max(500, "Admin reply cannot exceed 500 characters")
    .optional(),
});

export type AdminModerateReviewFormData = z.infer<
  typeof adminModerateReviewSchema
>;

export const adminReplyReviewSchema = z.object({
  adminReply: z
    .string()
    .trim()
    .min(1, "Admin reply is required")
    .max(500, "Admin reply cannot exceed 500 characters"),
});

export type AdminReplyReviewFormData = z.infer<typeof adminReplyReviewSchema>;
