"use client";

import { useQuery } from "@tanstack/react-query";
import { addressService } from "./index";

export const addressKeys = {
  all: ["addresses"] as const,
};

export function useGetAddresses(enabled = true) {
  return useQuery({
    queryKey: addressKeys.all,
    queryFn: ({ signal }) => addressService.list(signal),
    enabled,
  });
}
