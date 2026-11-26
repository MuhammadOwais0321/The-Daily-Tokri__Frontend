import { ADMIN_API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  ICreateSupplierPayload,
  ISupplier,
  ISupplierListParams,
  ISupplierListResponse,
  IUpdateSupplierPayload,
} from "./types";

function buildSupplierQueryString(params: ISupplierListParams = {}): string {
  const qs = new URLSearchParams();
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.isActive !== undefined) qs.set("isActive", String(params.isActive));

  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const supplierService = {
  listAdmin: async (
    params: ISupplierListParams = {},
    signal?: AbortSignal,
  ): Promise<ISupplierListResponse> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.suppliers.list}${buildSupplierQueryString(params)}`;
    const response = await request<ISupplierListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  getAdminDetail: async (
    id: string,
    signal?: AbortSignal,
  ): Promise<ISupplier> => {
    const token = getAuthToken();
    const response = await request<ISupplier>(
      ADMIN_API_ENDPOINTS.suppliers.detail(id),
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  create: async (payload: ICreateSupplierPayload): Promise<ISupplier> => {
    const token = getAuthToken();
    const response = await request<ISupplier>(
      ADMIN_API_ENDPOINTS.suppliers.create,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  update: async (
    id: string,
    payload: IUpdateSupplierPayload,
  ): Promise<ISupplier> => {
    const token = getAuthToken();
    const response = await request<ISupplier>(
      ADMIN_API_ENDPOINTS.suppliers.update(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  remove: async (id: string): Promise<void> => {
    const token = getAuthToken();
    await request<void>(ADMIN_API_ENDPOINTS.suppliers.delete(id), undefined, {
      method: "DELETE",
      token,
    });
  },
};
