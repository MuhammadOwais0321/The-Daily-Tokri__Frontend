"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { notificationService } from "./index";
import type { INotificationListParams } from "./types";

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (params: INotificationListParams) =>
    ["notifications", "list", params] as const,
  unreadCount: ["notifications", "unreadCount"] as const,
};

export function useGetNotifications(
  params: INotificationListParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: ({ signal }) => notificationService.list(params, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useGetUnreadNotificationCount(enabled = true) {
  return useQuery({
    queryKey: notificationKeys.unreadCount,
    queryFn: ({ signal }) => notificationService.getUnreadCount(signal),
    refetchInterval: 30_000,
    enabled,
  });
}
