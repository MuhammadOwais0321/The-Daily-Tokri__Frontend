"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { authKeys } from "@/services/auth/queries";
import { useAuthStore } from "@/stores/auth-store";
import { useShopStore } from "@/stores/shop-store";
import { userService } from "./index";
import { userKeys } from "./queries";
import type {
  IUpdateUserPreferencesPayload,
  IUpdateUserProfilePayload,
} from "./types";

export function useUpdateUserProfile() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);
  const currentUser = useAuthStore((state) => state.user);

  return useMutation({
    mutationFn: (payload: IUpdateUserProfilePayload) =>
      userService.updateProfile(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(userKeys.me, updated);
      if (currentUser) {
        setUser({
          ...currentUser,
          name: updated.name,
          phone: updated.phone,
        });
      }
      queryClient.invalidateQueries({ queryKey: authKeys.me });
      toastSuccess("Profile updated", "Your contact details have been saved.");
    },
    onError: (error: Error) => {
      toastError("Failed to update profile", error.message);
    },
  });
}

export function useUpdateUserPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: IUpdateUserPreferencesPayload) =>
      userService.upsertPreferences(payload),
    onSuccess: (prefs) => {
      queryClient.setQueryData(userKeys.preferences, prefs);
      toastSuccess("Preferences saved", "Notification settings updated.");
    },
    onError: (error: Error) => {
      toastError("Failed to save preferences", error.message);
    },
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);
  const resetCartLocal = useShopStore((state) => state.resetCartLocal);

  return useMutation({
    mutationFn: () => userService.deleteAccount(),
    onSuccess: () => {
      logout();
      resetCartLocal();
      queryClient.clear();
      toastSuccess(
        "Account deleted",
        "Your personal details have been anonymized and signed out.",
      );
    },
    onError: (error: Error) => {
      toastError("Failed to delete account", error.message);
    },
  });
}
