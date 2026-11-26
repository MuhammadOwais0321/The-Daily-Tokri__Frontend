"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface NotificationPreferenceState {
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
}

/** Per-browser preference controlling whether live notification chimes play. */
export const useNotificationPreferenceStore =
  create<NotificationPreferenceState>()(
    persist(
      (set, get) => ({
        soundEnabled: true,
        setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
        toggleSound: () => set({ soundEnabled: !get().soundEnabled }),
      }),
      {
        name: "the-daily-tokri-notification-pref",
        partialize: (state) => ({
          soundEnabled: state.soundEnabled,
        }),
      },
    ),
  );
