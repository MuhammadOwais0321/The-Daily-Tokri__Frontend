import { z } from "zod";

const LINK_URL_REGEX = /^(https?:\/\/.+|\/(?!\/).*)$/i;

export const bannerSchema = z.object({
  title: z
    .string()
    .trim()
    .max(120, "Title must not exceed 120 characters")
    .optional(),
  subtitle: z
    .string()
    .trim()
    .max(255, "Subtitle must not exceed 255 characters")
    .optional(),
  linkUrl: z
    .string()
    .trim()
    .max(500, "Link URL must not exceed 500 characters")
    .refine((val) => val === "" || LINK_URL_REGEX.test(val), {
      message: "Link URL must be a relative path (starting with /) or an http(s) URL",
    })
    .optional(),
  sortOrder: z
    .number()
    .int("Sort order must be an integer")
    .min(0, "Sort order must be at least 0")
    .max(100, "Sort order must not exceed 100")
    .default(0),
  isActive: z.boolean().default(true),
});

export type BannerFormData = z.infer<typeof bannerSchema>;
