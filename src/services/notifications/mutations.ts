"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { notificationService } from "./index";
import { notificationKeys } from "./queries";

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
    onError: (error: Error) => {
      toastError("Could not mark notification as read", error.message);
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      if (res.count > 0) {
        toastSuccess("Notifications cleared", res.message);
      }
    },
    onError: (error: Error) => {
      toastError("Could not mark all notifications as read", error.message);
    },
  });
}
