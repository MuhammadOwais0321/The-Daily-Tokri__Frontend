import { ADMIN_API_ENDPOINTS } from "@/lib/api";
import { ApiError, request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type { DashboardPeriod, IDashboardResponse } from "./types";

export const dashboardService = {
  get: async (
    period: DashboardPeriod = "today",
    signal?: AbortSignal,
  ): Promise<IDashboardResponse> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.dashboard}?period=${encodeURIComponent(period)}`;
    const response = await request<IDashboardResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  exportCsv: async (period: DashboardPeriod = "today"): Promise<void> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.dashboardExport}?period=${encodeURIComponent(period)}`;
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "text/csv",
      },
      credentials: "include",
    });

    if (!res.ok) {
      throw new ApiError(
        res.status,
        res.statusText || "Failed to export dashboard report.",
      );
    }

    const csvText = await res.text();
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = downloadUrl;
    link.download = `dashboard-${period}-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(downloadUrl);
  },
};
