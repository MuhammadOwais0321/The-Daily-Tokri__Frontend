"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toastError, toastSuccess } from "@/lib/toast";
import { userKeys } from "@/services/user/queries";
import { reviewService } from "./index";
import { reviewKeys } from "./queries";
import type {
  IAdminReplyReviewPayload,
  ICreateReviewPayload,
  IModerateReviewPayload,
  IUpdateReviewPayload,
} from "./types";

export function useCreateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ICreateReviewPayload) => reviewService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      queryClient.invalidateQueries({ queryKey: userKeys.stats });
      toastSuccess(
        "Review submitted",
        "Your review is pending admin moderation.",
      );
    },
    onError: (error: Error) => {
      toastError("Could not submit review", error.message);
    },
  });
}

export function useUpdateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: IUpdateReviewPayload;
    }) => reviewService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      queryClient.invalidateQueries({ queryKey: userKeys.stats });
      toastSuccess(
        "Review updated",
        "Your changes were saved and submitted for moderation.",
      );
    },
    onError: (error: Error) => {
      toastError("Could not update review", error.message);
    },
  });
}

export function useDeleteMyReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => reviewService.removeMy(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      queryClient.invalidateQueries({ queryKey: userKeys.stats });
      toastSuccess("Review deleted", "Your review has been removed.");
    },
    onError: (error: Error) => {
      toastError("Could not delete review", error.message);
    },
  });
}

export function useUploadReviewImages() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, files }: { id: string; files: File[] }) =>
      reviewService.uploadImages(id, files),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
    onError: (error: Error) => {
      toastError("Failed to upload review images", error.message);
    },
  });
}

export function useDeleteReviewImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, imageId }: { id: string; imageId: string }) =>
      reviewService.deleteImage(id, imageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      toastSuccess("Image removed", "Review photo deleted.");
    },
    onError: (error: Error) => {
      toastError("Could not remove image", error.message);
    },
  });
}

export function useModerateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: IModerateReviewPayload;
    }) => reviewService.moderateStatus(id, payload),
    onSuccess: (review) => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      toastSuccess(
        `Review ${review.status.toLowerCase()}`,
        review.status === "APPROVED"
          ? "Review is now visible on the storefront."
          : "Review has been rejected.",
      );
    },
    onError: (error: Error) => {
      toastError("Moderation failed", error.message);
    },
  });
}

export function useReplyToReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: IAdminReplyReviewPayload;
    }) => reviewService.replyAdmin(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      toastSuccess("Reply saved", "Your reply is attached to the review.");
    },
    onError: (error: Error) => {
      toastError("Could not save reply", error.message);
    },
  });
}

export function useDeleteAdminReply() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => reviewService.removeAdminReply(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      toastSuccess("Reply removed", "Admin reply has been deleted.");
    },
    onError: (error: Error) => {
      toastError("Could not remove reply", error.message);
    },
  });
}

export function useDeleteAdminReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => reviewService.removeAdmin(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      toastSuccess("Review deleted", "Review has been removed.");
    },
    onError: (error: Error) => {
      toastError("Could not delete review", error.message);
    },
  });
}
