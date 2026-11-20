"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { inventoryKeys } from "@/services/inventory/queries";
import { batchService } from "./index";
import { batchKeys } from "./queries";
import type { ICreateBatchPayload, IUpdateBatchPayload } from "./types";

export function useCreateBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ICreateBatchPayload) => batchService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: batchKeys.all });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toastSuccess(
        "Batch created",
        `Added ${created.batchCode} (+${created.qtyOnHand}) for "${created.productName}".`,
      );
    },
    onError: (error: Error) => {
      toastError("Failed to create batch", error.message);
    },
  });
}

export function useUpdateBatchExpiry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: IUpdateBatchPayload;
    }) => batchService.updateExpiry(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: batchKeys.all });
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toastSuccess(
        "Batch expiry updated",
        `Updated expiry for ${updated.batchCode} (${updated.productName}).`,
      );
    },
    onError: (error: Error) => {
      toastError("Failed to update batch expiry", error.message);
    },
  });
}
