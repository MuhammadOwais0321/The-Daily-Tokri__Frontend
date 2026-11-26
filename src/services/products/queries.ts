"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { productService } from "./index";
import type { IProductListParams } from "./types";

export const productKeys = {
  all: ["products"] as const,
  publicList: (params: IProductListParams) =>
    ["products", "public", "list", params] as const,
  publicDetail: (id: string) => ["products", "public", "detail", id] as const,
  adminList: (params: IProductListParams) =>
    ["products", "admin", "list", params] as const,
  adminDetail: (id: string) => ["products", "admin", "detail", id] as const,
  allergens: (id: string) => ["products", "admin", "allergens", id] as const,
};

export function useGetPublicProducts(params: IProductListParams = {}) {
  return useQuery({
    queryKey: productKeys.publicList(params),
    queryFn: ({ signal }) => productService.listPublic(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useGetPublicProductDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: productKeys.publicDetail(id),
    queryFn: ({ signal }) => productService.getPublicDetail(id, signal),
    enabled: enabled && Boolean(id),
  });
}

export function useGetAdminProducts(params: IProductListParams = {}) {
  return useQuery({
    queryKey: productKeys.adminList(params),
    queryFn: ({ signal }) => productService.listAdmin(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useGetAdminProductDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: productKeys.adminDetail(id),
    queryFn: ({ signal }) => productService.getAdminDetail(id, signal),
    enabled: enabled && Boolean(id),
  });
}

export function useGetProductAllergens(productId: string, enabled = true) {
  return useQuery({
    queryKey: productKeys.allergens(productId),
    queryFn: ({ signal }) => productService.listAllergens(productId, signal),
    enabled: enabled && Boolean(productId),
  });
}
