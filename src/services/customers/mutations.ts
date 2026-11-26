"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { customerService } from "./index";
import { adminCustomerKeys } from "./queries";
import type { IUpdateCustomerStatusPayload } from "./types";

export function useUpdateCustomerStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: IUpdateCustomerStatusPayload;
    }) => customerService.updateStatus(id, payload),
    onSuccess: (customer) => {
      queryClient.invalidateQueries({ queryKey: adminCustomerKeys.all });
      toastSuccess(
        customer.isActive ? "Customer activated" : "Customer deactivated",
        `${customer.name} (${customer.email}) is now ${
          customer.isActive ? "active" : "inactive"
        }.`,
      );
    },
    onError: (error: Error) => {
      toastError("Failed to update customer status", error.message);
    },
  });
}
