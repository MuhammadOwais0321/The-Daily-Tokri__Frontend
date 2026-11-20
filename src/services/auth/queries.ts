"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth-store";
import { authService } from "./index";

export const authKeys = {
  me: ["auth", "me"] as const,
};

/** Fetches and verifies the current authenticated user from `GET /auth/me`. */
export function useGetMe(enabled = true) {
  const token = useAuthStore((state) => state.token);

  return useQuery({
    queryKey: authKeys.me,
    queryFn: ({ signal }) => authService.getMe(signal),
    enabled: enabled && Boolean(token),
    retry: false,
  });
}
