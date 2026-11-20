"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_THEME_ID } from "@/lib/themes";

export type UserThemeMode = "store" | "dark" | "light";

interface ThemePreferenceState {
  userMode: UserThemeMode;
  lastServerThemeId: string | null;
  setUserMode: (mode: UserThemeMode) => void;
  toggleDarkLight: (serverThemeId: string) => void;
  syncServerTheme: (serverThemeId: string) => void;
  resetToStore: () => void;
}

/**
 * Resolves the effective theme ID by combining the admin-configured storewide theme
 * with the user's personal Dark/Normal browser preference.
 */
export function resolveEffectiveThemeId(
  serverThemeId: string | undefined | null,
  userMode: UserThemeMode,
): string {
  const storeTheme = serverThemeId || DEFAULT_THEME_ID;
  if (userMode === "dark") return "dark";
  if (userMode === "light") {
    return storeTheme === "dark" ? DEFAULT_THEME_ID : storeTheme;
  }
  return storeTheme;
}

/** Per-user browser preference allowing Dark/Normal override over the store default. */
export const useThemePreferenceStore = create<ThemePreferenceState>()(
  persist(
    (set, get) => ({
      userMode: "store",
      lastServerThemeId: null,
      setUserMode: (mode) => set({ userMode: mode }),
      toggleDarkLight: (serverThemeId) => {
        const currentEffective = resolveEffectiveThemeId(
          serverThemeId,
          get().userMode,
        );
        if (currentEffective === "dark") {
          set({
            userMode: serverThemeId === "dark" ? "light" : "store",
          });
        } else {
          set({ userMode: "dark" });
        }
      },
      syncServerTheme: (serverThemeId) => {
        const prev = get().lastServerThemeId;
        if (prev === serverThemeId) return;
        // Reset per-user override when admin publishes a new storewide theme
        if (prev !== null && prev !== serverThemeId) {
          set({ lastServerThemeId: serverThemeId, userMode: "store" });
        } else {
          set({ lastServerThemeId: serverThemeId });
        }
      },
      resetToStore: () => set({ userMode: "store" }),
    }),
    {
      name: "the-daily-tokri-theme-pref",
      partialize: (state) => ({
        userMode: state.userMode,
        lastServerThemeId: state.lastServerThemeId,
      }),
    },
  ),
);
