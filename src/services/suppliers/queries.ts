"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { supplierService } from "./index";
import type { ISupplierListParams } from "./types";

export const supplierKeys = {
  all: ["suppliers"] as const,
  adminList: (params: ISupplierListParams) =>
    ["suppliers", "admin", "list", params] as const,
  adminDetail: (id: string) => ["suppliers", "admin", "detail", id] as const,
};

export function useGetAdminSuppliers(params: ISupplierListParams = {}) {
  return useQuery({
    queryKey: supplierKeys.adminList(params),
    queryFn: ({ signal }) => supplierService.listAdmin(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useGetAdminSupplierDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: supplierKeys.adminDetail(id),
    queryFn: ({ signal }) => supplierService.getAdminDetail(id, signal),
    enabled: Boolean(id) && enabled,
  });
}
