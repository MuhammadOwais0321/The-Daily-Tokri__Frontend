"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { productService } from "./index";
import { productKeys } from "./queries";
import type { ICreateProductPayload, IUpdateProductPayload } from "./types";

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ICreateProductPayload) => productService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toastSuccess("Product created", `"${created.name}" (${created.sku}) added.`);
    },
    onError: (error: Error) => {
      toastError("Failed to create product", error.message);
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: IUpdateProductPayload }) =>
      productService.update(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      toastSuccess("Product updated", `"${updated.name}" has been saved.`);
    },
    onError: (error: Error) => {
      toastError("Failed to update product", error.message);
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => productService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toastSuccess("Product deleted", "The product has been removed.");
    },
    onError: (error: Error) => {
      toastError("Failed to delete product", error.message);
    },
  });
}

export function useUploadProductImages() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      files,
      isPrimaryIndex = 0,
    }: {
      id: string;
      files: File[];
      isPrimaryIndex?: number;
    }) => productService.uploadImages(id, files, isPrimaryIndex),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: productKeys.adminDetail(id) });
      toastSuccess("Images uploaded", "Product images updated.");
    },
    onError: (error: Error) => {
      toastError("Failed to upload images", error.message);
    },
  });
}

export function useSetPrimaryProductImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, imageId }: { productId: string; imageId: string }) =>
      productService.setPrimaryImage(productId, imageId),
    onSuccess: (_, { productId }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({
        queryKey: productKeys.adminDetail(productId),
      });
      toastSuccess("Primary image updated", "Product cover image updated.");
    },
    onError: (error: Error) => {
      toastError("Failed to update image", error.message);
    },
  });
}

export function useDeleteProductImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, imageId }: { productId: string; imageId: string }) =>
      productService.deleteImage(productId, imageId),
    onSuccess: (_, { productId }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({
        queryKey: productKeys.adminDetail(productId),
      });
      toastSuccess("Image deleted", "Product image removed.");
    },
    onError: (error: Error) => {
      toastError("Failed to delete image", error.message);
    },
  });
}
