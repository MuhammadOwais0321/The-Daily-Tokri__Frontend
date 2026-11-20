"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { useThemePreferenceStore } from "@/stores/theme-preference-store";
import { themeService } from "./index";
import { themeKeys } from "./queries";
import type { IUpdateThemePayload } from "./types";

export function useUpdateTheme() {
  const queryClient = useQueryClient();
  const syncServerTheme = useThemePreferenceStore((state) => state.syncServerTheme);
  const resetToStore = useThemePreferenceStore((state) => state.resetToStore);

  return useMutation({
    mutationFn: (payload: IUpdateThemePayload) => themeService.updateActive(payload),
    onSuccess: (data) => {
      syncServerTheme(data.activeTheme);
      resetToStore();
      queryClient.setQueryData(themeKeys.active, data);
      queryClient.invalidateQueries({ queryKey: themeKeys.active });
      toastSuccess("Theme updated", `Active theme set to "${data.activeTheme}".`);
    },
    onError: (error: Error) => {
      toastError("Failed to update theme", error.message);
    },
  });
}
