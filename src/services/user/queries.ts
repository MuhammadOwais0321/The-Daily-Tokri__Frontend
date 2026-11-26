"use client";

import { useQuery } from "@tanstack/react-query";
import { userService } from "./index";

export const userKeys = {
  me: ["user", "me"] as const,
  stats: ["user", "stats"] as const,
  preferences: ["user", "preferences"] as const,
};

export function useGetUserProfile(enabled = true) {
  return useQuery({
    queryKey: userKeys.me,
    queryFn: ({ signal }) => userService.getMe(signal),
    enabled,
  });
}

export function useGetUserStats(enabled = true) {
  return useQuery({
    queryKey: userKeys.stats,
    queryFn: ({ signal }) => userService.getStats(signal),
    enabled,
  });
}

export function useGetUserPreferences(enabled = true) {
  return useQuery({
    queryKey: userKeys.preferences,
    queryFn: ({ signal }) => userService.getPreferences(signal),
    enabled,
  });
}
