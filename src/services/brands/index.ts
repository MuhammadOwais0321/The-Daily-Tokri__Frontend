import { ADMIN_API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IBrand,
  IBrandListParams,
  IBrandListResponse,
  ICreateBrandPayload,
  IUpdateBrandPayload,
} from "./types";

const UPLOAD_TIMEOUT_MS = 30_000;

function buildBrandQueryString(params: IBrandListParams = {}): string {
  const qs = new URLSearchParams();
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.isActive !== undefined) qs.set("isActive", String(params.isActive));

  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const brandService = {
  listAdmin: async (
    params: IBrandListParams = {},
    signal?: AbortSignal,
  ): Promise<IBrandListResponse> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.brands.list}${buildBrandQueryString(params)}`;
    const response = await request<IBrandListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  getAdminDetail: async (id: string, signal?: AbortSignal): Promise<IBrand> => {
    const token = getAuthToken();
    const response = await request<IBrand>(
      ADMIN_API_ENDPOINTS.brands.detail(id),
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  create: async (payload: ICreateBrandPayload): Promise<IBrand> => {
    const token = getAuthToken();
    const response = await request<IBrand>(
      ADMIN_API_ENDPOINTS.brands.create,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  update: async (
    id: string,
    payload: IUpdateBrandPayload,
  ): Promise<IBrand> => {
    const token = getAuthToken();
    const response = await request<IBrand>(
      ADMIN_API_ENDPOINTS.brands.update(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  remove: async (id: string): Promise<void> => {
    const token = getAuthToken();
    await request<void>(ADMIN_API_ENDPOINTS.brands.delete(id), undefined, {
      method: "DELETE",
      token,
    });
  },

  uploadLogo: async (id: string, logo: File): Promise<IBrand> => {
    const token = getAuthToken();
    const formData = new FormData();
    formData.append("logo", logo);
    const response = await request<IBrand>(
      ADMIN_API_ENDPOINTS.brands.uploadLogo(id),
      formData,
      {
        method: "POST",
        token,
        contentType: "multipart/form-data",
        timeoutMs: UPLOAD_TIMEOUT_MS,
      },
    );
    return response.data!;
  },

  deleteLogo: async (id: string): Promise<IBrand> => {
    const token = getAuthToken();
    const response = await request<IBrand>(
      ADMIN_API_ENDPOINTS.brands.deleteLogo(id),
      undefined,
      { method: "DELETE", token },
    );
    return response.data!;
  },
};
