"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useActiveTheme } from "@/hooks/use-active-theme";
import { themeKeys } from "@/services/theme/queries";
import { useThemePreferenceStore } from "@/stores/theme-preference-store";

/**
 * Fetches `GET /theme` on app load, syncs admin theme updates across all users/tabs,
 * and applies the effective theme's CSS variables onto `<html>`.
 */
export function ThemeSync() {
  const queryClient = useQueryClient();
  const { theme, fetchedServerThemeId } = useActiveTheme();
  const syncServerTheme = useThemePreferenceStore((state) => state.syncServerTheme);

  useEffect(() => {
    if (fetchedServerThemeId) {
      syncServerTheme(fetchedServerThemeId);
    }
  }, [fetchedServerThemeId, syncServerTheme]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === "the-daily-tokri-theme-pref") {
        void useThemePreferenceStore.persist.rehydrate();
        void queryClient.invalidateQueries({ queryKey: themeKeys.active });
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [queryClient]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme.id;
    root.style.colorScheme = theme.id === "dark" ? "dark" : "light";

    for (const [key, value] of Object.entries(theme.colors)) {
      root.style.setProperty(key, value);
    }

    root.style.setProperty("--theme-hero-image", `url("${theme.images.hero}")`);
    root.style.setProperty("--theme-pattern-image", `url("${theme.images.pattern}")`);
    root.style.setProperty(
      "--theme-decoration-image",
      `url("${theme.images.decoration}")`,
    );
  }, [theme]);

  return null;
}
