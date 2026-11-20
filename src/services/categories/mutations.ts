"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { categoryService } from "./index";
import { categoryKeys } from "./queries";
import type { ICreateCategoryPayload, IUpdateCategoryPayload } from "./types";

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ICreateCategoryPayload) => categoryService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      toastSuccess("Category created", `"${created.name}" has been added.`);
    },
    onError: (error: Error) => {
      toastError("Failed to create category", error.message);
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: IUpdateCategoryPayload }) =>
      categoryService.update(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      toastSuccess("Category updated", `"${updated.name}" has been saved.`);
    },
    onError: (error: Error) => {
      toastError("Failed to update category", error.message);
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => categoryService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      toastSuccess("Category deleted", "The category has been removed.");
    },
    onError: (error: Error) => {
      toastError("Failed to delete category", error.message);
    },
  });
}

export function useUploadCategoryImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, image }: { id: string; image: File }) =>
      categoryService.uploadImage(id, image),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      toastSuccess("Image uploaded", "Category image updated.");
    },
    onError: (error: Error) => {
      toastError("Failed to upload image", error.message);
    },
  });
}

export function useDeleteCategoryImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => categoryService.deleteImage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.all });
      toastSuccess("Image removed", "Category image has been deleted.");
    },
    onError: (error: Error) => {
      toastError("Failed to remove image", error.message);
    },
  });
}
