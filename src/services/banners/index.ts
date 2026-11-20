import { ADMIN_API_ENDPOINTS, API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IAdminBannerListResponse,
  IBanner,
  ICreateBannerPayload,
  IPublicBannerListResponse,
  IUpdateBannerPayload,
} from "./types";

const UPLOAD_TIMEOUT_MS = 30_000;

function buildBannerCreateFormData(payload: ICreateBannerPayload): FormData {
  const formData = new FormData();
  formData.append("image", payload.image);
  if (payload.title !== undefined && payload.title !== null) {
    formData.append("title", payload.title);
  }
  if (payload.subtitle !== undefined && payload.subtitle !== null) {
    formData.append("subtitle", payload.subtitle);
  }
  if (payload.linkUrl !== undefined && payload.linkUrl !== null) {
    formData.append("linkUrl", payload.linkUrl);
  }
  if (payload.sortOrder !== undefined) {
    formData.append("sortOrder", String(payload.sortOrder));
  }
  if (payload.isActive !== undefined) {
    formData.append("isActive", String(payload.isActive));
  }
  return formData;
}

export const bannerService = {
  listPublic: async (signal?: AbortSignal): Promise<IPublicBannerListResponse> => {
    const response = await request<IPublicBannerListResponse>(
      API_ENDPOINTS.banners.list,
      undefined,
      { method: "GET", signal },
    );
    return response.data!;
  },

  listAdmin: async (signal?: AbortSignal): Promise<IAdminBannerListResponse> => {
    const token = getAuthToken();
    const response = await request<IAdminBannerListResponse>(
      ADMIN_API_ENDPOINTS.banners.list,
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  getAdminDetail: async (id: string, signal?: AbortSignal): Promise<IBanner> => {
    const token = getAuthToken();
    const response = await request<IBanner>(
      ADMIN_API_ENDPOINTS.banners.detail(id),
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  create: async (payload: ICreateBannerPayload): Promise<IBanner> => {
    const token = getAuthToken();
    const formData = buildBannerCreateFormData(payload);
    const response = await request<IBanner>(
      ADMIN_API_ENDPOINTS.banners.create,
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

  update: async (id: string, payload: IUpdateBannerPayload): Promise<IBanner> => {
    const token = getAuthToken();
    const response = await request<IBanner>(
      ADMIN_API_ENDPOINTS.banners.update(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  replaceImage: async (id: string, image: File): Promise<IBanner> => {
    const token = getAuthToken();
    const formData = new FormData();
    formData.append("image", image);
    const response = await request<IBanner>(
      ADMIN_API_ENDPOINTS.banners.replaceImage(id),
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

  remove: async (id: string): Promise<void> => {
    const token = getAuthToken();
    await request<void>(ADMIN_API_ENDPOINTS.banners.delete(id), undefined, {
      method: "DELETE",
      token,
    });
  },
};
