import { API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IAuthUser,
  IChangePasswordPayload,
  IEmailOnlyPayload,
  ILoginPayload,
  ILoginResponse,
  IMessageResponse,
  IRegisterPayload,
  IRegisterResponse,
  IResetPasswordPayload,
  IVerifyEmailPayload,
} from "./types";

export const authService = {
  login: async (payload: ILoginPayload): Promise<ILoginResponse> => {
    const response = await request<ILoginResponse>(
      API_ENDPOINTS.auth.login,
      payload,
      { method: "POST", skipAuthRefresh: true },
    );
    return response.data!;
  },

  refresh: async (): Promise<ILoginResponse> => {
    const response = await request<ILoginResponse>(
      API_ENDPOINTS.auth.refresh,
      undefined,
      { method: "POST", skipAuthRefresh: true },
    );
    return response.data!;
  },

  register: async (payload: IRegisterPayload): Promise<IRegisterResponse> => {
    const response = await request<IRegisterResponse>(
      API_ENDPOINTS.auth.register,
      payload,
      { method: "POST" },
    );
    return response.data!;
  },

  verifyEmail: async (payload: IVerifyEmailPayload): Promise<IMessageResponse> => {
    const response = await request<IMessageResponse>(
      API_ENDPOINTS.auth.verifyEmail,
      payload,
      { method: "POST" },
    );
    return response.data!;
  },

  resendVerification: async (
    payload: IEmailOnlyPayload,
  ): Promise<IMessageResponse> => {
    const response = await request<IMessageResponse>(
      API_ENDPOINTS.auth.resendVerification,
      payload,
      { method: "POST" },
    );
    return response.data!;
  },

  forgotPassword: async (
    payload: IEmailOnlyPayload,
  ): Promise<IMessageResponse> => {
    const response = await request<IMessageResponse>(
      API_ENDPOINTS.auth.forgotPassword,
      payload,
      { method: "POST" },
    );
    return response.data!;
  },

  resetPassword: async (
    payload: IResetPasswordPayload,
  ): Promise<IMessageResponse> => {
    const response = await request<IMessageResponse>(
      API_ENDPOINTS.auth.resetPassword,
      payload,
      { method: "POST" },
    );
    return response.data!;
  },

  changePassword: async (
    payload: IChangePasswordPayload,
  ): Promise<IMessageResponse> => {
    const token = getAuthToken();
    const response = await request<IMessageResponse>(
      API_ENDPOINTS.auth.changePassword,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  getMe: async (signal?: AbortSignal): Promise<IAuthUser> => {
    const token = getAuthToken();
    const response = await request<IAuthUser>(API_ENDPOINTS.auth.me, undefined, {
      method: "GET",
      token,
      signal,
    });
    return response.data!;
  },

  logout: async (): Promise<void> => {
    await request<void>(API_ENDPOINTS.auth.logout, undefined, {
      method: "POST",
    });
  },
};
