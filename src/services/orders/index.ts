import { ADMIN_API_ENDPOINTS, API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  ICancelAdminOrderPayload,
  ICancelCustomerOrderPayload,
  ICreateOrderPayload,
  IListAdminOrdersParams,
  IListCustomerOrdersParams,
  IOrderListResponse,
  IOrderResponse,
  IUpdateOrderStatusPayload,
} from "./types";

export const orderService = {
  create: async (payload: ICreateOrderPayload): Promise<IOrderResponse> => {
    const token = getAuthToken();
    const response = await request<IOrderResponse>(
      API_ENDPOINTS.orders.create,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  listMy: async (
    params: IListCustomerOrdersParams = {},
    signal?: AbortSignal,
  ): Promise<IOrderListResponse> => {
    const token = getAuthToken();
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    if (params.status) query.set("status", params.status);
    if (params.search?.trim()) query.set("search", params.search.trim());

    const qs = query.toString();
    const url = `${API_ENDPOINTS.orders.listMy}${qs ? `?${qs}` : ""}`;
    const response = await request<IOrderListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  getMyDetail: async (
    id: string,
    signal?: AbortSignal,
  ): Promise<IOrderResponse> => {
    const token = getAuthToken();
    const response = await request<IOrderResponse>(
      API_ENDPOINTS.orders.detailMy(id),
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  cancelMy: async (
    id: string,
    payload: ICancelCustomerOrderPayload,
  ): Promise<IOrderResponse> => {
    const token = getAuthToken();
    const response = await request<IOrderResponse>(
      API_ENDPOINTS.orders.cancelMy(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  listAdmin: async (
    params: IListAdminOrdersParams = {},
    signal?: AbortSignal,
  ): Promise<IOrderListResponse> => {
    const token = getAuthToken();
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    if (params.status) query.set("status", params.status);
    if (params.paymentStatus) query.set("paymentStatus", params.paymentStatus);
    if (params.deliveryType) query.set("deliveryType", params.deliveryType);
    if (params.search?.trim()) query.set("search", params.search.trim());
    if (params.dateFrom) query.set("dateFrom", params.dateFrom);
    if (params.dateTo) query.set("dateTo", params.dateTo);
    if (params.sortBy) query.set("sortBy", params.sortBy);
    if (params.sortOrder) query.set("sortOrder", params.sortOrder);

    const qs = query.toString();
    const url = `${ADMIN_API_ENDPOINTS.orders.list}${qs ? `?${qs}` : ""}`;
    const response = await request<IOrderListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  getAdminDetail: async (
    id: string,
    signal?: AbortSignal,
  ): Promise<IOrderResponse> => {
    const token = getAuthToken();
    const response = await request<IOrderResponse>(
      ADMIN_API_ENDPOINTS.orders.detail(id),
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  updateAdminStatus: async (
    id: string,
    payload: IUpdateOrderStatusPayload,
  ): Promise<IOrderResponse> => {
    const token = getAuthToken();
    const response = await request<IOrderResponse>(
      ADMIN_API_ENDPOINTS.orders.updateStatus(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  cancelAdmin: async (
    id: string,
    payload: ICancelAdminOrderPayload,
  ): Promise<IOrderResponse> => {
    const token = getAuthToken();
    const response = await request<IOrderResponse>(
      ADMIN_API_ENDPOINTS.orders.cancel(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },
};
