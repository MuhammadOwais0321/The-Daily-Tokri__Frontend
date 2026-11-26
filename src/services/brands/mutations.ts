"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { brandService } from "./index";
import { brandKeys } from "./queries";
import type { ICreateBrandPayload, IUpdateBrandPayload } from "./types";

export function useCreateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ICreateBrandPayload) => brandService.create(payload),
    onSuccess: (created, _, context) => {
      void context;
      queryClient.invalidateQueries({ queryKey: brandKeys.all });
      toastSuccess("Brand created", `"${created.name}" has been added.`);
    },
    onError: (error: Error) => {
      toastError("Failed to create brand", error.message);
    },
  });
}

export function useUpdateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: IUpdateBrandPayload }) =>
      brandService.update(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: brandKeys.all });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toastSuccess("Brand updated", `"${updated.name}" has been saved.`);
    },
    onError: (error: Error) => {
      toastError("Failed to update brand", error.message);
    },
  });
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => brandService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandKeys.all });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toastSuccess("Brand deleted", "The brand has been removed.");
    },
    onError: (error: Error) => {
      toastError("Failed to delete brand", error.message);
    },
  });
}

export function useUploadBrandLogo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, logo }: { id: string; logo: File }) =>
      brandService.uploadLogo(id, logo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandKeys.all });
      toastSuccess("Logo uploaded", "Brand logo updated.");
    },
    onError: (error: Error) => {
      toastError("Failed to upload logo", error.message);
    },
  });
}

export function useDeleteBrandLogo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => brandService.deleteLogo(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandKeys.all });
      toastSuccess("Logo removed", "Brand logo has been deleted.");
    },
    onError: (error: Error) => {
      toastError("Failed to remove logo", error.message);
    },
  });
}
