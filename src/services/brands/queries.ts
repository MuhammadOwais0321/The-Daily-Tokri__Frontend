"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { brandService } from "./index";
import type { IBrandListParams } from "./types";

export const brandKeys = {
  all: ["brands"] as const,
  adminList: (params: IBrandListParams) =>
    ["brands", "admin", "list", params] as const,
  adminDetail: (id: string) => ["brands", "admin", "detail", id] as const,
};

export function useGetAdminBrands(params: IBrandListParams = {}) {
  return useQuery({
    queryKey: brandKeys.adminList(params),
    queryFn: ({ signal }) => brandService.listAdmin(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useGetAdminBrandDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: brandKeys.adminDetail(id),
    queryFn: ({ signal }) => brandService.getAdminDetail(id, signal),
    enabled: Boolean(id) && enabled,
  });
}
