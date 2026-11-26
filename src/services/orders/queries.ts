"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { orderService } from "./index";
import type {
  IListAdminOrdersParams,
  IListCustomerOrdersParams,
} from "./types";

export const customerOrderKeys = {
  all: ["customerOrders"] as const,
  list: (params: IListCustomerOrdersParams) =>
    ["customerOrders", "list", params] as const,
  detail: (id: string) => ["customerOrders", "detail", id] as const,
};

export const adminOrderKeys = {
  all: ["adminOrders"] as const,
  list: (params: IListAdminOrdersParams) =>
    ["adminOrders", "list", params] as const,
  detail: (id: string) => ["adminOrders", "detail", id] as const,
};

export function useGetCustomerOrders(
  params: IListCustomerOrdersParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: customerOrderKeys.list(params),
    queryFn: ({ signal }) => orderService.listMy(params, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useGetCustomerOrderDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: customerOrderKeys.detail(id),
    queryFn: ({ signal }) => orderService.getMyDetail(id, signal),
    enabled: enabled && Boolean(id),
  });
}

export function useGetAdminOrders(
  params: IListAdminOrdersParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: adminOrderKeys.list(params),
    queryFn: ({ signal }) => orderService.listAdmin(params, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useGetAdminOrderDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: adminOrderKeys.detail(id),
    queryFn: ({ signal }) => orderService.getAdminDetail(id, signal),
    enabled: enabled && Boolean(id),
  });
}
