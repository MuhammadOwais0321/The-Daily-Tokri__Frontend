import { API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IAddToCartPayload,
  ICartResponse,
  IUpdateCartItemPayload,
} from "./types";

export const cartService = {
  get: async (signal?: AbortSignal): Promise<ICartResponse> => {
    const token = getAuthToken();
    const response = await request<ICartResponse>(API_ENDPOINTS.cart.get, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  addItem: async (payload: IAddToCartPayload): Promise<ICartResponse> => {
    const token = getAuthToken();
    const response = await request<ICartResponse>(
      API_ENDPOINTS.cart.items,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  updateItem: async (
    itemId: string,
    payload: IUpdateCartItemPayload,
  ): Promise<ICartResponse> => {
    const token = getAuthToken();
    const response = await request<ICartResponse>(
      API_ENDPOINTS.cart.item(itemId),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  removeItem: async (itemId: string): Promise<void> => {
    const token = getAuthToken();
    await request<void>(API_ENDPOINTS.cart.item(itemId), undefined, {
      method: "DELETE",
      token,
    });
  },

  clear: async (): Promise<void> => {
    const token = getAuthToken();
    await request<void>(API_ENDPOINTS.cart.clear, undefined, {
      method: "DELETE",
      token,
    });
  },
};
