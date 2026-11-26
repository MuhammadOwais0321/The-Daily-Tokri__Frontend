import { ADMIN_API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IAdminCustomer,
  IAdminCustomerListResponse,
  IListCustomersParams,
  IUpdateCustomerStatusPayload,
} from "./types";

export const customerService = {
  list: async (
    params: IListCustomersParams = {},
    signal?: AbortSignal,
  ): Promise<IAdminCustomerListResponse> => {
    const token = getAuthToken();
    const query = new URLSearchParams();
    query.set("role", "CUSTOMER");
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    if (params.search?.trim()) query.set("search", params.search.trim());
    if (params.isActive !== undefined) {
      query.set("isActive", String(params.isActive));
    }
    if (params.includeDeleted !== undefined) {
      query.set("includeDeleted", String(params.includeDeleted));
    }

    const url = `${ADMIN_API_ENDPOINTS.customers.list}?${query.toString()}`;
    const response = await request<IAdminCustomerListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  updateStatus: async (
    id: string,
    payload: IUpdateCustomerStatusPayload,
  ): Promise<IAdminCustomer> => {
    const token = getAuthToken();
    const response = await request<IAdminCustomer>(
      ADMIN_API_ENDPOINTS.customers.updateStatus(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },
};
