import { ADMIN_API_ENDPOINTS, API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type { IThemeResponse, IUpdateThemePayload } from "./types";

export const themeService = {
  getActive: async (signal?: AbortSignal): Promise<IThemeResponse> => {
    const response = await request<IThemeResponse>(API_ENDPOINTS.theme.get, undefined, {
      method: "GET",
      signal,
    });
    return response.data!;
  },

  updateActive: async (payload: IUpdateThemePayload): Promise<IThemeResponse> => {
    const token = getAuthToken();
    const response = await request<IThemeResponse>(
      ADMIN_API_ENDPOINTS.theme.update,
      payload,
      {
        method: "PATCH",
        token,
      },
    );
    return response.data!;
  },
};
