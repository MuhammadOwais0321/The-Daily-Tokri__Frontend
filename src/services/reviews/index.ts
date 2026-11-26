import { ADMIN_API_ENDPOINTS, API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IAdminReplyReviewPayload,
  ICreateReviewPayload,
  IModerateReviewPayload,
  IPublicProductReviewsResponse,
  IReview,
  IReviewListResponse,
  IReviewQueryParams,
  IUpdateReviewPayload,
} from "./types";

const UPLOAD_TIMEOUT_MS = 30_000;

function buildReviewQuery(params: IReviewQueryParams = {}): string {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.productId) query.set("productId", params.productId);
  if (params.userId) query.set("userId", params.userId);
  if (params.status) query.set("status", params.status);
  if (params.rating) query.set("rating", String(params.rating));
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.sortBy) query.set("sortBy", params.sortBy);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export const reviewService = {
  listByProduct: async (
    productId: string,
    params: IReviewQueryParams = {},
    signal?: AbortSignal,
  ): Promise<IPublicProductReviewsResponse> => {
    const url = `${API_ENDPOINTS.reviews.byProduct(productId)}${buildReviewQuery(params)}`;
    const response = await request<IPublicProductReviewsResponse>(
      url,
      undefined,
      { method: "GET", signal },
    );
    return response.data!;
  },

  listMy: async (
    params: IReviewQueryParams = {},
    signal?: AbortSignal,
  ): Promise<IReviewListResponse> => {
    const token = getAuthToken();
    const url = `${API_ENDPOINTS.reviews.listMy}${buildReviewQuery(params)}`;
    const response = await request<IReviewListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  create: async (payload: ICreateReviewPayload): Promise<IReview> => {
    const token = getAuthToken();
    const response = await request<IReview>(
      API_ENDPOINTS.reviews.create,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  update: async (
    id: string,
    payload: IUpdateReviewPayload,
  ): Promise<IReview> => {
    const token = getAuthToken();
    const response = await request<IReview>(
      API_ENDPOINTS.reviews.update(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  removeMy: async (id: string): Promise<void> => {
    const token = getAuthToken();
    await request<void>(API_ENDPOINTS.reviews.delete(id), undefined, {
      method: "DELETE",
      token,
    });
  },

  uploadImages: async (id: string, files: File[]): Promise<IReview> => {
    const token = getAuthToken();
    const formData = new FormData();
    for (const file of files) {
      formData.append("images", file);
    }
    const response = await request<IReview>(
      API_ENDPOINTS.reviews.uploadImages(id),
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

  deleteImage: async (id: string, imageId: string): Promise<IReview> => {
    const token = getAuthToken();
    const response = await request<IReview>(
      API_ENDPOINTS.reviews.deleteImage(id, imageId),
      undefined,
      { method: "DELETE", token },
    );
    return response.data!;
  },

  listAdmin: async (
    params: IReviewQueryParams = {},
    signal?: AbortSignal,
  ): Promise<IReviewListResponse> => {
    const token = getAuthToken();
    const url = `${ADMIN_API_ENDPOINTS.reviews.list}${buildReviewQuery(params)}`;
    const response = await request<IReviewListResponse>(url, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  moderateStatus: async (
    id: string,
    payload: IModerateReviewPayload,
  ): Promise<IReview> => {
    const token = getAuthToken();
    const response = await request<IReview>(
      ADMIN_API_ENDPOINTS.reviews.updateStatus(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  replyAdmin: async (
    id: string,
    payload: IAdminReplyReviewPayload,
  ): Promise<IReview> => {
    const token = getAuthToken();
    const response = await request<IReview>(
      ADMIN_API_ENDPOINTS.reviews.reply(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  removeAdminReply: async (id: string): Promise<void> => {
    const token = getAuthToken();
    await request<void>(ADMIN_API_ENDPOINTS.reviews.deleteReply(id), undefined, {
      method: "DELETE",
      token,
    });
  },

  removeAdmin: async (id: string): Promise<void> => {
    const token = getAuthToken();
    await request<void>(ADMIN_API_ENDPOINTS.reviews.delete(id), undefined, {
      method: "DELETE",
      token,
    });
  },
};
