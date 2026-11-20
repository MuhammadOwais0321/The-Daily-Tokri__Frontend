"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { inventoryService } from "./index";
import type { IInventoryListParams } from "./types";

export const inventoryKeys = {
  all: ["inventory"] as const,
  list: (params: IInventoryListParams) => ["inventory", "list", params] as const,
  detail: (id: string) => ["inventory", "detail", id] as const,
  availableProducts: () => ["inventory", "available-products"] as const,
  transactions: (id: string, page: number) =>
    ["inventory", "transactions", id, page] as const,
};

export function useGetAdminInventory(params: IInventoryListParams = {}) {
  return useQuery({
    queryKey: inventoryKeys.list(params),
    queryFn: ({ signal }) => inventoryService.listAdmin(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useGetAdminInventoryDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: inventoryKeys.detail(id),
    queryFn: ({ signal }) => inventoryService.getAdminDetail(id, signal),
    enabled: enabled && Boolean(id),
  });
}

export function useGetAvailableInventoryProducts(enabled = true) {
  return useQuery({
    queryKey: inventoryKeys.availableProducts(),
    queryFn: ({ signal }) => inventoryService.listAvailableProducts(1, 100, signal),
    enabled,
  });
}

export function useGetInventoryTransactions(
  id: string,
  page = 1,
  enabled = true,
) {
  return useQuery({
    queryKey: inventoryKeys.transactions(id, page),
    queryFn: ({ signal }) =>
      inventoryService.listInventoryTransactions(id, page, 20, signal),
    enabled: enabled && Boolean(id),
    placeholderData: keepPreviousData,
  });
}
