import { API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IUpdateUserPreferencesPayload,
  IUpdateUserProfilePayload,
  IUserPreference,
  IUserProfile,
  IUserStats,
} from "./types";

export const userService = {
  getMe: async (signal?: AbortSignal): Promise<IUserProfile> => {
    const token = getAuthToken();
    const response = await request<IUserProfile>(
      API_ENDPOINTS.user.me,
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  getStats: async (signal?: AbortSignal): Promise<IUserStats> => {
    const token = getAuthToken();
    const response = await request<IUserStats>(
      API_ENDPOINTS.user.stats,
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  updateProfile: async (
    payload: IUpdateUserProfilePayload,
  ): Promise<IUserProfile> => {
    const token = getAuthToken();
    const response = await request<IUserProfile>(
      API_ENDPOINTS.user.update,
      payload,
      { method: "PUT", token },
    );
    return response.data!;
  },

  getPreferences: async (signal?: AbortSignal): Promise<IUserPreference> => {
    const token = getAuthToken();
    const response = await request<IUserPreference>(
      API_ENDPOINTS.user.preferences,
      undefined,
      { method: "GET", token, signal },
    );
    return response.data!;
  },

  upsertPreferences: async (
    payload: IUpdateUserPreferencesPayload,
  ): Promise<IUserPreference> => {
    const token = getAuthToken();
    const response = await request<IUserPreference>(
      API_ENDPOINTS.user.preferences,
      payload,
      { method: "PUT", token },
    );
    return response.data!;
  },

  deleteAccount: async (): Promise<void> => {
    const token = getAuthToken();
    await request<void>(API_ENDPOINTS.user.delete, undefined, {
      method: "DELETE",
      token,
    });
  },
};
