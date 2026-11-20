"use client";

import { useQuery } from "@tanstack/react-query";
import { themeService } from "./index";

export const themeKeys = {
  active: ["theme", "active"] as const,
};

/** Fetches the active storefront theme identifier from `GET /theme` and keeps clients in sync. */
export function useGetActiveTheme() {
  return useQuery({
    queryKey: themeKeys.active,
    queryFn: ({ signal }) => themeService.getActive(signal),
    staleTime: 10_000,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchInterval: 15_000,
  });
}
