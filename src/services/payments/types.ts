import type { PaymentStatus } from "@/services/orders/types";

export interface IInitiatePaymentPayload {
  orderId: string;
}

export interface IInitiatePaymentResponse {
  paymentId: string;
  gatewayRef: string;
  amount: string;
  status: PaymentStatus;
  orderId: string;
  orderNumber: string;
}

export type MockPaymentOutcome = "succeeded" | "failed";

export interface IMockCompletePaymentPayload {
  outcome: MockPaymentOutcome;
  failureReason?: string;
}

export interface IMockCompleteResponse {
  paymentId: string;
  status: PaymentStatus;
  orderId: string;
  orderNumber: string;
}
