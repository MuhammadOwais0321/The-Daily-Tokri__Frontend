import { ADMIN_API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IBatchDetail,
  IBatchListParams,
  IBatchListResponse,
  ICreateBatchPayload,
  IUpdateBatchPayload,
} from "./types";

function buildBatchQueryString(params: IBatchListParams = {}): string {
  const qs = new URLSearchParams();
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.inventoryId) qs.set("inventoryId", params.inventoryId);
  if (params.productId) qs.set("productId", params.productId);
  if (params.categoryId) qs.set("categoryId", params.categoryId);
  if (params.status) qs.set("status", params.status);
  if (params.expiryFrom) qs.set("expiryFrom", params.expiryFrom);
  if (params.expiryTo) qs.set("expiryTo", params.expiryTo);
  if (params.search?.trim()) qs.set("search", params.search.trim());
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const batchService = {
  listAdmin: async (
    params: IBatchListParams = {},
    signal?: AbortSignal,
  ): Promise<IBatchListResponse> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.batches.list}${buildBatchQueryString(params)}`;
    const response = await request<IBatchListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  getAdminDetail: async (
    id: string,
    signal?: AbortSignal,
  ): Promise<IBatchDetail> => {
    const token = getAuthToken();
    const response = await request<IBatchDetail>(
      ADMIN_API_ENDPOINTS.batches.detail(id),
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  create: async (payload: ICreateBatchPayload): Promise<IBatchDetail> => {
    const token = getAuthToken();
    const response = await request<IBatchDetail>(
      ADMIN_API_ENDPOINTS.batches.create,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  updateExpiry: async (
    id: string,
    payload: IUpdateBatchPayload,
  ): Promise<IBatchDetail> => {
    const token = getAuthToken();
    const response = await request<IBatchDetail>(
      ADMIN_API_ENDPOINTS.batches.update(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },
};
