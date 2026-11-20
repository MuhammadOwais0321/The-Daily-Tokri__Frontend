"use client";

import * as React from "react";
import { useRef } from "react";
import Image from "next/image";
import { ImagePlus, LoaderCircle, Star, Trash2 } from "lucide-react";
import { ErrorState } from "@/components/shared/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { validateImageFile } from "@/lib/image-upload";
import { toastError } from "@/lib/toast";
import {
  useDeleteProductImage,
  useSetPrimaryProductImage,
  useUploadProductImages,
} from "@/services/products/mutations";
import { useGetAdminProductDetail } from "@/services/products/queries";
import {
  MAX_PRODUCT_IMAGES,
  MAX_PRODUCT_IMAGE_SIZE,
} from "@/services/products/types";

export interface ProductImagesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  productName: string;
}

export function ProductImagesDialog({
  open,
  onOpenChange,
  productId,
  productName,
}: ProductImagesDialogProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { data, isLoading, isError, error, refetch } = useGetAdminProductDetail(
    productId,
    open && Boolean(productId),
  );

  const uploadMutation = useUploadProductImages();
  const setPrimaryMutation = useSetPrimaryProductImage();
  const deleteMutation = useDeleteProductImage();

  const images = data?.images ?? [];
  const remainingSlots = Math.max(0, MAX_PRODUCT_IMAGES - images.length);

  const handleFilesSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (picked.length === 0) return;

    if (picked.length > remainingSlots) {
      toastError(
        "Too many images",
        `You can upload at most ${remainingSlots} more image(s) (max ${MAX_PRODUCT_IMAGES}).`,
      );
      return;
    }

    for (const file of picked) {
      const err = validateImageFile(file, MAX_PRODUCT_IMAGE_SIZE);
      if (err) {
        toastError("Invalid image", `${file.name}: ${err}`);
        return;
      }
    }

    uploadMutation.mutate({
      id: productId,
      files: picked,
      isPrimaryIndex: images.length === 0 ? 0 : -1,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Product Images — {productName}</DialogTitle>
          <DialogDescription>
            Upload up to {MAX_PRODUCT_IMAGES} images (max 5 MB each). One image must remain primary.
          </DialogDescription>
        </DialogHeader>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={handleFilesSelected}
        />

        {isLoading ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : isError ? (
          <ErrorState
            title="Could not load product images"
            message={error.message}
            onRetry={() => void refetch()}
          />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant="secondary">
                {images.length} / {MAX_PRODUCT_IMAGES} Images
              </Badge>
              <Button
                type="button"
                variant="cta"
                size="sm"
                disabled={remainingSlots === 0 || uploadMutation.isPending}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploadMutation.isPending ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <ImagePlus className="size-4" />
                )}
                Upload Images
              </Button>
            </div>

            {images.length === 0 ? (
              <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No images uploaded for this product yet.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="flex flex-col overflow-hidden rounded-md border border-border bg-card"
                  >
                    <div className="relative h-28 w-full bg-muted">
                      <Image
                        src={img.url}
                        alt={img.altText || productName}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                      {img.isPrimary ? (
                        <Badge variant="success" className="absolute top-2 left-2">
                          Primary
                        </Badge>
                      ) : null}
                    </div>
                    <div className="flex items-center justify-between gap-1 p-2">
                      {!img.isPrimary ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={setPrimaryMutation.isPending}
                          onClick={() =>
                            setPrimaryMutation.mutate({
                              productId,
                              imageId: img.id,
                            })
                          }
                        >
                          <Star className="size-3.5" />
                          Primary
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">Cover</span>
                      )}

                      <Button
                        type="button"
                        size="icon"
                        variant="destructive"
                        aria-label="Delete product image"
                        disabled={deleteMutation.isPending}
                        onClick={() =>
                          deleteMutation.mutate({
                            productId,
                            imageId: img.id,
                          })
                        }
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
