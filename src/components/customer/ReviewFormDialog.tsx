"use client";

import * as React from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { StarRating } from "@/components/shared/StarRating";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { validateImageFile } from "@/lib/image-upload";
import { toastError } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { reviewFormSchema, type ReviewFormData } from "@/modules/zod/review.model";
import {
  useCreateReview,
  useDeleteReviewImage,
  useUpdateReview,
  useUploadReviewImages,
} from "@/services/reviews/mutations";
import {
  MAX_REVIEW_IMAGES,
  MAX_REVIEW_IMAGE_SIZE,
  type IReview,
} from "@/services/reviews/types";

export interface ReviewTargetItem {
  orderItemId: string;
  productName: string;
  existingReview?: IReview;
}

export interface ReviewFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  target: ReviewTargetItem | null;
}

function ReviewFormBody({
  target,
  onOpenChange,
}: {
  target: ReviewTargetItem;
  onOpenChange: (open: boolean) => void;
}) {
  const existing = target.existingReview;
  const isEditing = Boolean(existing);

  const createMutation = useCreateReview();
  const updateMutation = useUpdateReview();
  const uploadImagesMutation = useUploadReviewImages();
  const deleteImageMutation = useDeleteReviewImage();

  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const existingImages = existing?.images ?? [];
  const remainingSlots = Math.max(
    0,
    MAX_REVIEW_IMAGES - existingImages.length - selectedFiles.length,
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewFormSchema),
    mode: "onChange",
    defaultValues: {
      rating: existing?.rating ?? 5,
      comment: existing?.comment ?? "",
    },
  });

  const isPending =
    isSubmitting ||
    createMutation.isPending ||
    updateMutation.isPending ||
    uploadImagesMutation.isPending ||
    deleteImageMutation.isPending;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const available = MAX_REVIEW_IMAGES - existingImages.length - selectedFiles.length;
    if (files.length > available) {
      toastError(
        "Too many images",
        `You can attach up to ${MAX_REVIEW_IMAGES} images per review.`,
      );
      return;
    }

    for (const file of files) {
      const err = validateImageFile(file, MAX_REVIEW_IMAGE_SIZE);
      if (err) {
        toastError("Invalid image", err);
        return;
      }
    }

    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const onSubmit = async (data: ReviewFormData) => {
    const trimmedComment = data.comment?.trim();

    let savedReview: IReview;
    if (existing) {
      savedReview = await updateMutation.mutateAsync({
        id: existing.id,
        payload: {
          rating: data.rating,
          comment: trimmedComment ?? "",
        },
      });
    } else {
      savedReview = await createMutation.mutateAsync({
        orderItemId: target.orderItemId,
        rating: data.rating,
        ...(trimmedComment ? { comment: trimmedComment } : {}),
      });
    }

    if (selectedFiles.length > 0) {
      await uploadImagesMutation.mutateAsync({
        id: savedReview.id,
        files: selectedFiles,
      });
    }

    onOpenChange(false);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {isEditing ? (
        <p className="rounded-md border border-border bg-status-warning/50 px-3 py-2 text-xs text-status-warning-foreground">
          Updating a review resets its moderation status to{" "}
          <strong>Pending</strong> until approved again.
        </p>
      ) : null}

      <div className="space-y-1.5">
        <Label>Your Rating *</Label>
        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <div className="flex items-center gap-3">
              <StarRating
                value={field.value}
                onChange={field.onChange}
                disabled={isPending}
                size="md"
              />
              <span className="text-xs text-muted-foreground">
                {field.value} / 5
              </span>
            </div>
          )}
        />
        {errors.rating ? (
          <p className="text-xs font-medium text-destructive">
            {errors.rating.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="review-comment">Comment (Optional)</Label>
        <textarea
          id="review-comment"
          rows={4}
          maxLength={1000}
          disabled={isPending}
          placeholder="Share your experience with quality, freshness, or packaging..."
          aria-invalid={Boolean(errors.comment)}
          className={cn(
            "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
          )}
          {...register("comment")}
        />
        {errors.comment ? (
          <p className="text-xs font-medium text-destructive">
            {errors.comment.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label>
            Photos ({existingImages.length + selectedFiles.length}/
            {MAX_REVIEW_IMAGES})
          </Label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isPending || remainingSlots <= 0}
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus className="size-3.5" />
            Add Photos
          </Button>
        </div>

        {existingImages.length > 0 || selectedFiles.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {existingImages.map((img) => (
              <div
                key={img.id}
                className="relative size-16 overflow-hidden rounded-md border border-border bg-muted"
              >
                <Image
                  src={img.url}
                  alt="Review attachment"
                  fill
                  unoptimized
                  className="object-cover"
                />
                <button
                  type="button"
                  disabled={isPending}
                  aria-label="Remove existing photo"
                  onClick={() =>
                    deleteImageMutation.mutate({
                      id: existing!.id,
                      imageId: img.id,
                    })
                  }
                  className="absolute top-0.5 right-0.5 rounded bg-destructive p-0.5 text-destructive-foreground shadow-xs hover:bg-destructive/90 cursor-pointer"
                >
                  <Trash2 className="size-3" />
                </button>
              </div>
            ))}

            {selectedFiles.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="flex items-center gap-1.5 rounded-md border border-border bg-muted/50 px-2.5 py-1.5 text-xs"
              >
                <span className="max-w-28 truncate">{file.name}</span>
                <button
                  type="button"
                  disabled={isPending}
                  aria-label={`Remove ${file.name}`}
                  onClick={() =>
                    setSelectedFiles((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-destructive hover:text-destructive/80 cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Optional: attach up to {MAX_REVIEW_IMAGES} JPEG/PNG/WEBP images (max
            5 MB each).
          </p>
        )}
      </div>

      <DialogFooter className="bg-modal-footer -mx-6 -mb-6 mt-2 rounded-b-lg border-t border-border px-6 py-4">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
        <Button type="submit" variant="cta" disabled={isPending}>
          {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
          {isEditing ? "Save Review" : "Submit Review"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ReviewFormDialog({
  open,
  onOpenChange,
  target,
}: ReviewFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {target?.existingReview ? "Edit Review" : "Write a Review"}
          </DialogTitle>
          <DialogDescription>
            {target
              ? `Verified purchase review for ${target.productName}`
              : ""}
          </DialogDescription>
        </DialogHeader>
        {target ? (
          <ReviewFormBody
            key={`${target.orderItemId}-${target.existingReview?.id ?? "new"}`}
            target={target}
            onOpenChange={onOpenChange}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
