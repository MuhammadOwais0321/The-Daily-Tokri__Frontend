import { ADMIN_API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IAdjustInventoryPayload,
  IAvailableProductListResponse,
  ICreateInventoryPayload,
  IInventoryListParams,
  IInventoryListResponse,
  IInventoryResponse,
  IInventoryTransactionsParams,
  ITransactionListResponse,
  IUpdateInventoryPayload,
} from "./types";

function buildInventoryQueryString(params: IInventoryListParams = {}): string {
  const qs = new URLSearchParams();
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.stockStatus) qs.set("stockStatus", params.stockStatus);
  if (params.search?.trim()) qs.set("search", params.search.trim());
  const str = qs.toString();
  return str ? `?${str}` : "";
}

function buildTransactionsQueryString(
  params: IInventoryTransactionsParams = {},
): string {
  const qs = new URLSearchParams();
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.q?.trim()) qs.set("q", params.q.trim());
  if (params.productId) qs.set("productId", params.productId);
  if (params.inventoryId) qs.set("inventoryId", params.inventoryId);
  if (params.type) qs.set("type", params.type);
  if (params.dateFrom) qs.set("dateFrom", params.dateFrom);
  if (params.dateTo) qs.set("dateTo", params.dateTo);
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const inventoryService = {
  listAdmin: async (
    params: IInventoryListParams = {},
    signal?: AbortSignal,
  ): Promise<IInventoryListResponse> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.inventory.list}${buildInventoryQueryString(params)}`;
    const response = await request<IInventoryListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  getAdminDetail: async (
    id: string,
    signal?: AbortSignal,
  ): Promise<IInventoryResponse> => {
    const token = getAuthToken();
    const response = await request<IInventoryResponse>(
      ADMIN_API_ENDPOINTS.inventory.detail(id),
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  listAvailableProducts: async (
    page = 1,
    limit = 100,
    signal?: AbortSignal,
  ): Promise<IAvailableProductListResponse> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.inventory.availableProducts}?page=${page}&limit=${limit}`;
    const response = await request<IAvailableProductListResponse>(
      url,
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  listInventoryTransactions: async (
    id: string,
    page = 1,
    limit = 20,
    signal?: AbortSignal,
  ): Promise<ITransactionListResponse> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.inventory.transactions(id)}?page=${page}&limit=${limit}`;
    const response = await request<ITransactionListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  listAllTransactions: async (
    params: IInventoryTransactionsParams = {},
    signal?: AbortSignal,
  ): Promise<ITransactionListResponse> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.inventory.allTransactions}${buildTransactionsQueryString(params)}`;
    const response = await request<ITransactionListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  create: async (payload: ICreateInventoryPayload): Promise<IInventoryResponse> => {
    const token = getAuthToken();
    const response = await request<IInventoryResponse>(
      ADMIN_API_ENDPOINTS.inventory.create,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  adjust: async (payload: IAdjustInventoryPayload): Promise<IInventoryResponse> => {
    const token = getAuthToken();
    const response = await request<IInventoryResponse>(
      ADMIN_API_ENDPOINTS.inventory.adjustments,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  updateThreshold: async (
    id: string,
    payload: IUpdateInventoryPayload,
  ): Promise<IInventoryResponse> => {
    const token = getAuthToken();
    const response = await request<IInventoryResponse>(
      ADMIN_API_ENDPOINTS.inventory.update(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },
};
