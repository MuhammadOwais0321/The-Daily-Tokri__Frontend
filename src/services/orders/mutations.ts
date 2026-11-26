"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { cartKeys } from "@/services/cart/queries";
import { orderService } from "./index";
import { adminOrderKeys, customerOrderKeys } from "./queries";
import type {
  ICancelAdminOrderPayload,
  ICancelCustomerOrderPayload,
  ICreateOrderPayload,
  IUpdateOrderStatusPayload,
} from "./types";

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ICreateOrderPayload) => orderService.create(payload),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: cartKeys.cart });
      queryClient.invalidateQueries({ queryKey: customerOrderKeys.all });
      queryClient.setQueryData(customerOrderKeys.detail(order.id), order);
    },
    onError: (error: Error) => {
      toastError("Order creation failed", error.message);
    },
  });
}

export function useCancelCustomerOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ICancelCustomerOrderPayload;
    }) => orderService.cancelMy(id, payload),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: customerOrderKeys.all });
      queryClient.setQueryData(customerOrderKeys.detail(order.id), order);
      const isRefund = order.status === "REFUND_PENDING";
      toastSuccess(
        isRefund ? "Cancellation & refund initiated" : "Order cancelled",
        isRefund
          ? `Order #${order.orderNumber} is being refunded and stock has been restored.`
          : `Order #${order.orderNumber} has been cancelled and stock has been restored.`,
      );
    },
    onError: (error: Error) => {
      toastError("Could not cancel order", error.message);
    },
  });
}

export function useUpdateAdminOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: IUpdateOrderStatusPayload;
    }) => orderService.updateAdminStatus(id, payload),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.all });
      queryClient.setQueryData(adminOrderKeys.detail(order.id), order);
      toastSuccess(
        "Order status updated",
        `Order #${order.orderNumber} is now ${order.status.replace(/_/g, " ")}.`,
      );
    },
    onError: (error: Error, variables) => {
      queryClient.refetchQueries({ queryKey: adminOrderKeys.all });
      queryClient.refetchQueries({
        queryKey: adminOrderKeys.detail(variables.id),
      });
      toastError("Could not update order status", error.message);
    },
  });
}

export function useCancelAdminOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ICancelAdminOrderPayload;
    }) => orderService.cancelAdmin(id, payload),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.all });
      queryClient.setQueryData(adminOrderKeys.detail(order.id), order);
      const isRefund = order.status === "REFUND_PENDING";
      toastSuccess(
        isRefund ? "Order cancelled & refund queued" : "Order cancelled",
        isRefund
          ? `Order #${order.orderNumber} marked for refund and stock restored.`
          : `Order #${order.orderNumber} cancelled and stock restored.`,
      );
    },
    onError: (error: Error, variables) => {
      queryClient.refetchQueries({ queryKey: adminOrderKeys.all });
      queryClient.refetchQueries({
        queryKey: adminOrderKeys.detail(variables.id),
      });
      toastError("Could not cancel order", error.message);
    },
  });
}
