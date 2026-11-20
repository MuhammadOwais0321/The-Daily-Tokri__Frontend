import { API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IAddress,
  ICreateAddressPayload,
  IUpdateAddressPayload,
} from "./types";

export const addressService = {
  list: async (signal?: AbortSignal): Promise<IAddress[]> => {
    const token = getAuthToken();
    const response = await request<IAddress[]>(
      API_ENDPOINTS.addresses.list,
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  create: async (payload: ICreateAddressPayload): Promise<IAddress> => {
    const token = getAuthToken();
    const response = await request<IAddress>(
      API_ENDPOINTS.addresses.create,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  update: async (
    id: string,
    payload: IUpdateAddressPayload,
  ): Promise<IAddress> => {
    const token = getAuthToken();
    const response = await request<IAddress>(
      API_ENDPOINTS.addresses.update(id),
      payload,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  setDefault: async (id: string): Promise<IAddress> => {
    const token = getAuthToken();
    const response = await request<IAddress>(
      API_ENDPOINTS.addresses.setDefault(id),
      undefined,
      { method: "PATCH", token },
    );
    return response.data!;
  },

  remove: async (id: string): Promise<void> => {
    const token = getAuthToken();
    await request<void>(API_ENDPOINTS.addresses.delete(id), undefined, {
      method: "DELETE",
      token,
    });
  },
};
