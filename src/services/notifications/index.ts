import { API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IMarkAllReadResponse,
  INotification,
  INotificationListParams,
  INotificationListResponse,
  IUnreadCountResponse,
} from "./types";

export const notificationService = {
  list: async (
    params: INotificationListParams = {},
    signal?: AbortSignal,
  ): Promise<INotificationListResponse> => {
    const token = getAuthToken();
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    if (params.unreadOnly !== undefined) {
      query.set("unreadOnly", String(params.unreadOnly));
    }

    const qs = query.toString();
    const url = `${API_ENDPOINTS.notifications.list}${qs ? `?${qs}` : ""}`;
    const response = await request<INotificationListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  getUnreadCount: async (
    signal?: AbortSignal,
  ): Promise<IUnreadCountResponse> => {
    const token = getAuthToken();
    const response = await request<IUnreadCountResponse>(
      API_ENDPOINTS.notifications.unreadCount,
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  markRead: async (id: string): Promise<INotification> => {
    const token = getAuthToken();
    const response = await request<INotification>(
      API_ENDPOINTS.notifications.markRead(id),
      undefined,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  markAllRead: async (): Promise<IMarkAllReadResponse> => {
    const token = getAuthToken();
    const response = await request<IMarkAllReadResponse>(
      API_ENDPOINTS.notifications.readAll,
      undefined,
      { method: "PATCH", token },
    );
    return response.data!;
  },
};
