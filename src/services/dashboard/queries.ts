"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "./index";
import type { DashboardPeriod } from "./types";

export const adminDashboardKeys = {
  all: ["adminDashboard"] as const,
  byPeriod: (period: DashboardPeriod) => ["adminDashboard", period] as const,
};

export function useGetAdminDashboard(
  period: DashboardPeriod = "today",
  enabled = true,
) {
  return useQuery({
    queryKey: adminDashboardKeys.byPeriod(period),
    queryFn: ({ signal }) => dashboardService.get(period, signal),
    enabled,
  });
}
