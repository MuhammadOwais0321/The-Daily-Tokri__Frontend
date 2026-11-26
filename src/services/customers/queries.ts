"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { customerService } from "./index";
import type { IListCustomersParams } from "./types";

export const adminCustomerKeys = {
  all: ["adminCustomers"] as const,
  list: (params: IListCustomersParams) =>
    ["adminCustomers", "list", params] as const,
};

export function useGetAdminCustomers(
  params: IListCustomersParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: adminCustomerKeys.list(params),
    queryFn: ({ signal }) => customerService.list(params, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}
