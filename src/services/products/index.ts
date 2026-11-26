import { ADMIN_API_ENDPOINTS, API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IAdminProduct,
  IAdminProductListResponse,
  ICreateProductAllergenPayload,
  ICreateProductPayload,
  IProductAllergen,
  IProductImage,
  IProductListParams,
  IPublicProduct,
  IPublicProductListResponse,
  IUpdateProductPayload,
} from "./types";

const UPLOAD_TIMEOUT_MS = 30_000;

function buildProductQueryString(params: IProductListParams = {}): string {
  const qs = new URLSearchParams();
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.q?.trim()) qs.set("q", params.q.trim());
  if (params.categoryId) qs.set("categoryId", params.categoryId);
  if (params.brandId) qs.set("brandId", params.brandId);
  if (params.supplierId) qs.set("supplierId", params.supplierId);
  if (params.storageType) qs.set("storageType", params.storageType);
  if (params.minPrice !== undefined) qs.set("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined) qs.set("maxPrice", String(params.maxPrice));
  if (params.isActive !== undefined) qs.set("isActive", String(params.isActive));
  if (params.allergens && params.allergens.length > 0) {
    qs.set("allergens", params.allergens.join(","));
  }
  if (params.sortBy) qs.set("sortBy", params.sortBy);
  if (params.sortOrder) qs.set("sortOrder", params.sortOrder);

  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const productService = {
  listPublic: async (
    params: IProductListParams = {},
    signal?: AbortSignal,
  ): Promise<IPublicProductListResponse> => {
    const url = `${API_ENDPOINTS.products.list}${buildProductQueryString(params)}`;
    const response = await request<IPublicProductListResponse>(url, undefined, {
      method: "GET",
      signal,
    });
    return response.data!;
  },

  getPublicDetail: async (
    id: string,
    signal?: AbortSignal,
  ): Promise<IPublicProduct> => {
    const response = await request<IPublicProduct>(
      API_ENDPOINTS.products.detail(id),
      undefined,
      { method: "GET", signal },
    );
    return response.data!;
  },

  listAdmin: async (
    params: IProductListParams = {},
    signal?: AbortSignal,
  ): Promise<IAdminProductListResponse> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.products.list}${buildProductQueryString(params)}`;
    const response = await request<IAdminProductListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  getAdminDetail: async (
    id: string,
    signal?: AbortSignal,
  ): Promise<IAdminProduct> => {
    const token = getAuthToken();
    const response = await request<IAdminProduct>(
      ADMIN_API_ENDPOINTS.products.detail(id),
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  create: async (payload: ICreateProductPayload): Promise<IAdminProduct> => {
    const token = getAuthToken();
    const response = await request<IAdminProduct>(
      ADMIN_API_ENDPOINTS.products.create,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  update: async (
    id: string,
    payload: IUpdateProductPayload,
  ): Promise<IAdminProduct> => {
    const token = getAuthToken();
    const response = await request<IAdminProduct>(
      ADMIN_API_ENDPOINTS.products.update(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  remove: async (id: string): Promise<void> => {
    const token = getAuthToken();
    await request<void>(ADMIN_API_ENDPOINTS.products.delete(id), undefined, {
      method: "DELETE",
      token,
    });
  },

  uploadImages: async (
    id: string,
    files: File[],
    isPrimaryIndex = 0,
  ): Promise<IProductImage[]> => {
    const token = getAuthToken();
    const formData = new FormData();
    for (const file of files) {
      formData.append("images", file);
    }
    const url = `${ADMIN_API_ENDPOINTS.products.uploadImages(id)}?isPrimaryIndex=${isPrimaryIndex}`;
    const response = await request<IProductImage[]>(url, formData, {
      method: "POST",
      token,
      contentType: "multipart/form-data",
      timeoutMs: UPLOAD_TIMEOUT_MS,
    });
    return response.data!;
  },

  setPrimaryImage: async (
    productId: string,
    imageId: string,
  ): Promise<IProductImage> => {
    const token = getAuthToken();
    const response = await request<IProductImage>(
      ADMIN_API_ENDPOINTS.products.updateImage(productId, imageId),
      { isPrimary: true },
      { method: "PATCH", token },
    );
    return response.data!;
  },

  deleteImage: async (productId: string, imageId: string): Promise<void> => {
    const token = getAuthToken();
    await request<void>(
      ADMIN_API_ENDPOINTS.products.deleteImage(productId, imageId),
      undefined,
      { method: "DELETE", token },
    );
  },

  listAllergens: async (
    productId: string,
    signal?: AbortSignal,
  ): Promise<IProductAllergen[]> => {
    const token = getAuthToken();
    const response = await request<IProductAllergen[]>(
      ADMIN_API_ENDPOINTS.products.allergens(productId),
      undefined,
      { method: "GET", token, signal },
    );
    return response.data ?? [];
  },

  addAllergen: async (
    productId: string,
    payload: ICreateProductAllergenPayload,
  ): Promise<IProductAllergen> => {
    const token = getAuthToken();
    const response = await request<IProductAllergen>(
      ADMIN_API_ENDPOINTS.products.allergens(productId),
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  deleteAllergen: async (
    productId: string,
    allergenId: string,
  ): Promise<void> => {
    const token = getAuthToken();
    await request<void>(
      ADMIN_API_ENDPOINTS.products.deleteAllergen(productId, allergenId),
      undefined,
      { method: "DELETE", token },
    );
  },
};
