"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { reviewService } from "./index";
import type { IReviewQueryParams } from "./types";

export const reviewKeys = {
  all: ["reviews"] as const,
  product: (productId: string, params: IReviewQueryParams = {}) =>
    ["reviews", "product", productId, params] as const,
  my: (params: IReviewQueryParams = {}) => ["reviews", "my", params] as const,
  admin: (params: IReviewQueryParams = {}) =>
    ["reviews", "admin", params] as const,
};

export function useGetProductReviews(
  productId: string,
  params: IReviewQueryParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: reviewKeys.product(productId, params),
    queryFn: ({ signal }) =>
      reviewService.listByProduct(productId, params, signal),
    placeholderData: keepPreviousData,
    enabled: enabled && Boolean(productId),
  });
}

export function useGetMyReviews(
  params: IReviewQueryParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: reviewKeys.my(params),
    queryFn: ({ signal }) => reviewService.listMy(params, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useGetAdminReviews(
  params: IReviewQueryParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: reviewKeys.admin(params),
    queryFn: ({ signal }) => reviewService.listAdmin(params, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}
