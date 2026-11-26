import type { IPaginatedResponse } from "@/lib/types/pagination";

export interface INotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  referenceId: string | null;
  referenceEvent: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export type INotificationListResponse = IPaginatedResponse<INotification>;

export interface IUnreadCountResponse {
  count: number;
}

export interface IMarkAllReadResponse {
  count: number;
  message: string;
}

export interface INotificationListParams {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}
