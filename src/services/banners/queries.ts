"use client";

import { useQuery } from "@tanstack/react-query";
import { bannerService } from "./index";

export const bannerKeys = {
  all: ["banners"] as const,
  publicList: () => ["banners", "public"] as const,
  adminList: () => ["banners", "admin", "list"] as const,
  adminDetail: (id: string) => ["banners", "admin", "detail", id] as const,
};

/** Fetches active storefront banners sorted by `sortOrder`. */
export function useGetPublicBanners() {
  return useQuery({
    queryKey: bannerKeys.publicList(),
    queryFn: ({ signal }) => bannerService.listPublic(signal),
  });
}

/** Fetches all banners (active and inactive) for the admin console. */
export function useGetAdminBanners() {
  return useQuery({
    queryKey: bannerKeys.adminList(),
    queryFn: ({ signal }) => bannerService.listAdmin(signal),
  });
}

/** Fetches single banner detail by UUID for the admin console. */
export function useGetAdminBannerDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: bannerKeys.adminDetail(id),
    queryFn: ({ signal }) => bannerService.getAdminDetail(id, signal),
    enabled: enabled && Boolean(id),
  });
}
