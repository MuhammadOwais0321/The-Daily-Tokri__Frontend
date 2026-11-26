"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { supplierService } from "./index";
import { supplierKeys } from "./queries";
import type { ICreateSupplierPayload, IUpdateSupplierPayload } from "./types";

export function useCreateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ICreateSupplierPayload) =>
      supplierService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.all });
      toastSuccess("Supplier created", `"${created.name}" has been added.`);
    },
    onError: (error: Error) => {
      toastError("Failed to create supplier", error.message);
    },
  });
}

export function useUpdateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: IUpdateSupplierPayload;
    }) => supplierService.update(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.all });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toastSuccess("Supplier updated", `"${updated.name}" has been saved.`);
    },
    onError: (error: Error) => {
      toastError("Failed to update supplier", error.message);
    },
  });
}

export function useDeleteSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => supplierService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.all });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toastSuccess("Supplier deleted", "The supplier has been removed.");
    },
    onError: (error: Error) => {
      toastError("Failed to delete supplier", error.message);
    },
  });
}
