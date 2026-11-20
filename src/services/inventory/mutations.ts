"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { inventoryService } from "./index";
import { inventoryKeys } from "./queries";
import type {
  IAdjustInventoryPayload,
  ICreateInventoryPayload,
  IUpdateInventoryPayload,
} from "./types";

export function useCreateInventory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ICreateInventoryPayload) =>
      inventoryService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toastSuccess(
        "Inventory created",
        `Stock initialized for "${created.productName}".`,
      );
    },
    onError: (error: Error) => {
      toastError("Failed to create inventory", error.message);
    },
  });
}

export function useAdjustInventory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: IAdjustInventoryPayload) =>
      inventoryService.adjust(payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toastSuccess(
        "Stock adjusted",
        `${updated.productName} now has ${updated.qtyOnHand} on hand.`,
      );
    },
    onError: (error: Error) => {
      toastError("Failed to adjust stock", error.message);
    },
  });
}

export function useUpdateInventoryThreshold() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: IUpdateInventoryPayload }) =>
      inventoryService.updateThreshold(id, payload),
    onSuccess: (updated, variables) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      if (variables.payload.batchId && variables.payload.expiryDate) {
        toastSuccess(
          "Batch expiry updated",
          `Expiry date updated for "${updated.productName}".`,
        );
        return;
      }
      toastSuccess(
        "Threshold updated",
        `Low-stock threshold for "${updated.productName}" set to ${updated.lowStockThreshold}.`,
      );
    },
    onError: (error: Error) => {
      toastError("Failed to update inventory", error.message);
    },
  });
}
