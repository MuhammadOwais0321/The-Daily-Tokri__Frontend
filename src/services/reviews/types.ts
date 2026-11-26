import type { IPaginatedResponse } from "@/lib/types/pagination";

export const MAX_REVIEW_IMAGES = 5;
export const MAX_REVIEW_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ReviewSortBy = "newest" | "highest" | "lowest";

export const REVIEW_STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
] as const;

export const REVIEW_RATING_FILTER_OPTIONS = [
  { value: "ALL", label: "All ratings" },
  { value: "5", label: "5 stars" },
  { value: "4", label: "4 stars" },
  { value: "3", label: "3 stars" },
  { value: "2", label: "2 stars" },
  { value: "1", label: "1 star" },
] as const;

export const REVIEW_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "highest", label: "Highest rated" },
  { value: "lowest", label: "Lowest rated" },
] as const;

export interface IReviewImage {
  id: string;
  reviewId: string;
  url: string;
  slot: number;
  createdAt: string;
}

export interface IReviewUserSummary {
  id: string;
  name: string;
  email?: string;
}

export interface IReviewProductSummary {
  id: string;
  name: string;
  slug: string;
  sku: string;
  primaryImage: string | null;
}

export interface IReview {
  id: string;
  orderItemId: string;
  productId: string;
  userId: string;
  rating: number;
  comment: string | null;
  status: ReviewStatus;
  adminReply: string | null;
  isLatest: boolean;
  images: IReviewImage[];
  user?: IReviewUserSummary;
  product?: IReviewProductSummary;
  orderNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IRatingBreakdown {
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
}

export interface IProductRatingSummary {
  averageRating: number;
  totalReviews: number;
  ratingBreakdown: IRatingBreakdown;
}

export type IReviewListResponse = IPaginatedResponse<IReview>;

export interface IPublicProductReviewsResponse extends IPaginatedResponse<IReview> {
  summary: IProductRatingSummary;
}

export interface IReviewQueryParams {
  page?: number;
  limit?: number;
  productId?: string;
  userId?: string;
  status?: ReviewStatus;
  rating?: number;
  search?: string;
  sortBy?: ReviewSortBy;
}

export interface ICreateReviewPayload {
  orderItemId: string;
  rating: number;
  comment?: string;
}

export interface IUpdateReviewPayload {
  rating?: number;
  comment?: string;
}

export interface IModerateReviewPayload {
  status: "APPROVED" | "REJECTED";
  adminReply?: string;
}

export interface IAdminReplyReviewPayload {
  adminReply: string;
}
