"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { bannerService } from "./index";
import { bannerKeys } from "./queries";
import type { ICreateBannerPayload, IUpdateBannerPayload } from "./types";

export function useCreateBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ICreateBannerPayload) => bannerService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bannerKeys.all });
      toastSuccess("Banner created", "The banner has been uploaded and saved.");
    },
    onError: (error: Error) => {
      toastError("Failed to create banner", error.message);
    },
  });
}

export function useUpdateBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: IUpdateBannerPayload }) =>
      bannerService.update(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: bannerKeys.all });
      queryClient.invalidateQueries({ queryKey: bannerKeys.adminDetail(id) });
      toastSuccess("Banner updated", "Banner details have been saved.");
    },
    onError: (error: Error) => {
      toastError("Failed to update banner", error.message);
    },
  });
}

export function useReplaceBannerImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, image }: { id: string; image: File }) =>
      bannerService.replaceImage(id, image),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: bannerKeys.all });
      queryClient.invalidateQueries({ queryKey: bannerKeys.adminDetail(id) });
      toastSuccess("Banner image updated", "The banner image has been replaced.");
    },
    onError: (error: Error) => {
      toastError("Failed to replace banner image", error.message);
    },
  });
}

export function useDeleteBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => bannerService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bannerKeys.all });
      toastSuccess("Banner deleted", "The banner has been removed.");
    },
    onError: (error: Error) => {
      toastError("Failed to delete banner", error.message);
    },
  });
}
