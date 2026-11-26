"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { customerOrderKeys } from "@/services/orders/queries";
import { paymentService } from "./index";
import type {
  IInitiatePaymentPayload,
  IMockCompletePaymentPayload,
} from "./types";

export function useInitiatePayment() {
  return useMutation({
    mutationFn: (payload: IInitiatePaymentPayload) =>
      paymentService.initiate(payload),
    onError: (error: Error) => {
      toastError("Payment initiation failed", error.message);
    },
  });
}

export function useMockCompletePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      paymentId,
      payload,
    }: {
      paymentId: string;
      payload: IMockCompletePaymentPayload;
    }) => paymentService.mockComplete(paymentId, payload),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: customerOrderKeys.all });
      queryClient.invalidateQueries({
        queryKey: customerOrderKeys.detail(result.orderId),
      });

      if (result.status === "PAID") {
        toastSuccess(
          "Payment confirmed",
          `Order #${result.orderNumber} has been paid and confirmed.`,
        );
      } else if (result.status === "FAILED") {
        toastError(
          "Payment failed",
          `Simulated payment failure for order #${result.orderNumber}. You can retry below.`,
        );
      }
    },
    onError: (error: Error) => {
      toastError("Payment processing failed", error.message);
    },
  });
}
