"use client";

import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import type { IAuthUser } from "@/services/auth/types";

interface AuthState {
  token: string | null;
  user: IAuthUser | null;
  rememberMe: boolean;
  _hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setAuth: (token: string, user: IAuthUser, rememberMe?: boolean) => void;
  setUser: (user: IAuthUser) => void;
  logout: () => void;
}

const authStorage: StateStorage = {
  getItem: (name) => {
    if (typeof window === "undefined") return null;
    try {
      return (
        window.sessionStorage.getItem(name) ?? window.localStorage.getItem(name)
      );
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    if (typeof window === "undefined") return;
    let rememberMe = false;
    try {
      const parsed = JSON.parse(value) as { state?: { rememberMe?: boolean } };
      rememberMe = Boolean(parsed?.state?.rememberMe);
    } catch {
      rememberMe = false;
    }

    try {
      if (rememberMe) {
        window.localStorage.setItem(name, value);
        window.sessionStorage.removeItem(name);
      } else {
        window.sessionStorage.setItem(name, value);
        window.localStorage.removeItem(name);
      }
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  },
  removeItem: (name) => {
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.removeItem(name);
      window.localStorage.removeItem(name);
    } catch {
      // Ignore storage errors
    }
  },
};

/** Persisted client auth store (localStorage when rememberMe is true, sessionStorage otherwise). */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      rememberMe: false,
      _hasHydrated: false,
      setHasHydrated: (hydrated) => set({ _hasHydrated: hydrated }),
      setAuth: (token, user, rememberMe) =>
        set((state) => ({
          token,
          user,
          rememberMe: rememberMe ?? state.rememberMe,
        })),
      setUser: (user) => set({ user }),
      logout: () => set({ token: null, user: null, rememberMe: false }),
    }),
    {
      name: "the-daily-tokri-auth",
      storage: createJSONStorage(() => authStorage),
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        rememberMe: state.rememberMe,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

/** Returns the current JWT token or throws `AuthTokenMissingError` if unauthenticated. */
export class AuthTokenMissingError extends Error {
  constructor() {
    super("Authentication token is missing. Please sign in.");
    this.name = "AuthTokenMissingError";
  }
}

export function getAuthToken(): string {
  const token = useAuthStore.getState().token;
  if (!token) throw new AuthTokenMissingError();
  return token;
}
