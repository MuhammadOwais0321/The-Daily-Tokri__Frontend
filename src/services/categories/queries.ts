"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { categoryService } from "./index";
import type { ICategoryListParams } from "./types";

export const categoryKeys = {
  all: ["categories"] as const,
  publicList: (params: ICategoryListParams) =>
    ["categories", "public", "list", params] as const,
  publicTree: () => ["categories", "public", "tree"] as const,
  adminList: (params: ICategoryListParams) =>
    ["categories", "admin", "list", params] as const,
  adminTree: (onlyActive: boolean) =>
    ["categories", "admin", "tree", onlyActive] as const,
  adminDetail: (id: string) => ["categories", "admin", "detail", id] as const,
};

export function useGetPublicCategories(
  params: ICategoryListParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: categoryKeys.publicList(params),
    queryFn: ({ signal }) => categoryService.listPublic(params, signal),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useGetPublicCategoryTree() {
  return useQuery({
    queryKey: categoryKeys.publicTree(),
    queryFn: ({ signal }) => categoryService.getPublicTree(signal),
  });
}

export function useGetAdminCategories(params: ICategoryListParams = {}) {
  return useQuery({
    queryKey: categoryKeys.adminList(params),
    queryFn: ({ signal }) => categoryService.listAdmin(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useGetAdminCategoryTree(onlyActive = false) {
  return useQuery({
    queryKey: categoryKeys.adminTree(onlyActive),
    queryFn: ({ signal }) => categoryService.getAdminTree(onlyActive, signal),
  });
}
