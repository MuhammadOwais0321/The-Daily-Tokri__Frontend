"use client";

import { DEFAULT_THEME_ID, getThemeConfig, type ThemeConfig } from "@/lib/themes";
import { useGetActiveTheme } from "@/services/theme/queries";
import {
  resolveEffectiveThemeId,
  useThemePreferenceStore,
  type UserThemeMode,
} from "@/stores/theme-preference-store";

/**
 * Returns the resolved effective `ThemeConfig` combining the admin's storewide theme
 * with the current user's personal Dark/Normal override.
 */
export function useActiveTheme(): {
  theme: ThemeConfig;
  serverThemeId: string;
  fetchedServerThemeId: string | undefined;
  userMode: UserThemeMode;
  isDarkActive: boolean;
  toggleDarkLight: () => void;
  resetToStore: () => void;
  isLoading: boolean;
  isError: boolean;
} {
  const { data, isLoading, isError } = useGetActiveTheme();
  const userMode = useThemePreferenceStore((state) => state.userMode);
  const lastServerThemeId = useThemePreferenceStore(
    (state) => state.lastServerThemeId,
  );
  const toggleStore = useThemePreferenceStore((state) => state.toggleDarkLight);
  const resetToStore = useThemePreferenceStore((state) => state.resetToStore);

  const fetchedServerThemeId = data?.activeTheme;
  const serverThemeId =
    fetchedServerThemeId ?? lastServerThemeId ?? DEFAULT_THEME_ID;
  const effectiveThemeId = resolveEffectiveThemeId(serverThemeId, userMode);
  const theme = getThemeConfig(effectiveThemeId);

  return {
    theme,
    serverThemeId,
    fetchedServerThemeId,
    userMode,
    isDarkActive: theme.id === "dark",
    toggleDarkLight: () => toggleStore(serverThemeId),
    resetToStore,
    isLoading,
    isError,
  };
}
