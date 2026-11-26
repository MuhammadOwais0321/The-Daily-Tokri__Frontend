import { API_ENDPOINTS } from "@/lib/api";
import { request } from "@/lib/networking/request";
import { getAuthToken } from "@/stores/auth-store";
import type {
  IInitiatePaymentPayload,
  IInitiatePaymentResponse,
  IMockCompletePaymentPayload,
  IMockCompleteResponse,
} from "./types";

export const paymentService = {
  initiate: async (
    payload: IInitiatePaymentPayload,
  ): Promise<IInitiatePaymentResponse> => {
    const token = getAuthToken();
    const response = await request<IInitiatePaymentResponse>(
      API_ENDPOINTS.payments.initiate,
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },

  mockComplete: async (
    paymentId: string,
    payload: IMockCompletePaymentPayload,
  ): Promise<IMockCompleteResponse> => {
    const token = getAuthToken();
    const response = await request<IMockCompleteResponse>(
      API_ENDPOINTS.payments.mockComplete(paymentId),
      payload,
      { method: "POST", token },
    );
    return response.data!;
  },
};
