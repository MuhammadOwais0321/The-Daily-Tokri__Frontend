import { ADMIN_API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type { IAuditLogListResponse, IListAuditLogsParams } from "./types";

export const auditService = {
  list: async (
    params: IListAuditLogsParams = {},
    signal?: AbortSignal,
  ): Promise<IAuditLogListResponse> => {
    const token = getAuthToken();
    const query = new URLSearchParams();

    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    if (params.q?.trim()) {
      query.set("q", params.q.trim());
    }
    if (params.entityType?.trim()) {
      query.set("entityType", params.entityType.trim().toUpperCase());
    }
    if (params.action?.trim()) {
      query.set("action", params.action.trim().toUpperCase());
    }
    if (params.entityId?.trim()) {
      query.set("entityId", params.entityId.trim());
    }
    if (params.actorId?.trim()) {
      query.set("actorId", params.actorId.trim());
    }
    if (params.actorType) {
      query.set("actorType", params.actorType);
    }
    if (params.dateFrom) {
      query.set("dateFrom", params.dateFrom);
    }
    if (params.dateTo) {
      query.set("dateTo", params.dateTo);
    }
    if (params.sortOrder) {
      query.set("sortOrder", params.sortOrder);
    }

    const queryString = query.toString();
    const url = queryString
      ? `${ADMIN_API_ENDPOINTS.auditLogs}?${queryString}`
      : ADMIN_API_ENDPOINTS.auditLogs;
    const response = await request<IAuditLogListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },
};
