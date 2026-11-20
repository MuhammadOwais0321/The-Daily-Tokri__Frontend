import { ADMIN_API_ENDPOINTS, API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  ICategory,
  ICategoryListParams,
  ICategoryListResponse,
  ICategoryTreeNode,
  ICreateCategoryPayload,
  IUpdateCategoryPayload,
} from "./types";

const UPLOAD_TIMEOUT_MS = 30_000;

function buildCategoryQueryString(params: ICategoryListParams = {}): string {
  const qs = new URLSearchParams();
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.parentId) qs.set("parentId", params.parentId);
  if (params.bestCategory !== undefined) {
    qs.set("bestCategory", String(params.bestCategory));
  }
  if (params.isActive !== undefined) {
    qs.set("isActive", String(params.isActive));
  }
  if (params.isLeaf !== undefined) {
    qs.set("isLeaf", String(params.isLeaf));
  }
  if (params.depth !== undefined) {
    qs.set("depth", String(params.depth));
  }
  if (params.sortBy) qs.set("sortBy", params.sortBy);
  if (params.sortOrder) qs.set("sortOrder", params.sortOrder);

  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const categoryService = {
  listPublic: async (
    params: ICategoryListParams = {},
    signal?: AbortSignal,
  ): Promise<ICategoryListResponse> => {
    const url = `${API_ENDPOINTS.categories.list}${buildCategoryQueryString(params)}`;
    const response = await request<ICategoryListResponse>(url, undefined, {
      method: "GET",
      signal,
    });
    return response.data!;
  },

  getPublicTree: async (signal?: AbortSignal): Promise<ICategoryTreeNode[]> => {
    const response = await request<ICategoryTreeNode[]>(
      API_ENDPOINTS.categories.tree,
      undefined,
      { method: "GET", signal },
    );
    return response.data!;
  },

  listAdmin: async (
    params: ICategoryListParams = {},
    signal?: AbortSignal,
  ): Promise<ICategoryListResponse> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.categories.list}${buildCategoryQueryString(params)}`;
    const response = await request<ICategoryListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  getAdminTree: async (
    onlyActive = false,
    signal?: AbortSignal,
  ): Promise<ICategoryTreeNode[]> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.categories.tree}${onlyActive ? "?onlyActive=true" : ""}`;
    const response = await request<ICategoryTreeNode[]>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  getAdminDetail: async (id: string, signal?: AbortSignal): Promise<ICategory> => {
    const token = getAuthToken();
    const response = await request<ICategory>(
      ADMIN_API_ENDPOINTS.categories.detail(id),
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  create: async (payload: ICreateCategoryPayload): Promise<ICategory> => {
    const token = getAuthToken();
    const response = await request<ICategory>(
      ADMIN_API_ENDPOINTS.categories.create,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  update: async (
    id: string,
    payload: IUpdateCategoryPayload,
  ): Promise<ICategory> => {
    const token = getAuthToken();
    const response = await request<ICategory>(
      ADMIN_API_ENDPOINTS.categories.update(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  remove: async (id: string): Promise<void> => {
    const token = getAuthToken();
    await request<void>(ADMIN_API_ENDPOINTS.categories.delete(id), undefined, {
      method: "DELETE",
      token,
    });
  },

  uploadImage: async (id: string, image: File): Promise<ICategory> => {
    const token = getAuthToken();
    const formData = new FormData();
    formData.append("image", image);
    const response = await request<ICategory>(
      ADMIN_API_ENDPOINTS.categories.uploadImage(id),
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

  deleteImage: async (id: string): Promise<ICategory> => {
    const token = getAuthToken();
    const response = await request<ICategory>(
      ADMIN_API_ENDPOINTS.categories.deleteImage(id),
      undefined,
      { method: "DELETE", token },
    );
    return response.data!;
  },
};
