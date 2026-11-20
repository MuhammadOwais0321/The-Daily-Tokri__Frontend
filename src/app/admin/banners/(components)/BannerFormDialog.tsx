"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { InputField } from "@/components/shared/InputField";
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
import { scrollToFirstError } from "@/lib/utils";
import { bannerSchema, type BannerFormData } from "@/modules/zod/banner.model";
import { useCreateBanner, useUpdateBanner } from "@/services/banners/mutations";
import { MAX_BANNER_IMAGE_SIZE, type IBanner } from "@/services/banners/types";

export interface BannerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banner: IBanner | null;
}

export function BannerFormDialog({
  open,
  onOpenChange,
  banner,
}: BannerFormDialogProps) {
  const isEditing = Boolean(banner);
  const createMutation = useCreateBanner();
  const updateMutation = useUpdateBanner();

  const [selectedImage, setSelectedImage] = useState<{
    file: File;
    previewUrl: string;
  } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BannerFormData>({
    resolver: zodResolver(bannerSchema) as never,
    mode: "onChange",
    defaultValues: {
      title: banner?.title ?? "",
      subtitle: banner?.subtitle ?? "",
      linkUrl: banner?.linkUrl ?? "",
      sortOrder: banner?.sortOrder ?? 0,
      isActive: banner?.isActive ?? true,
    },
  });

  useEffect(() => {
    previewUrlRef.current = selectedImage?.previewUrl ?? null;
  }, [selectedImage]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    if (!file) {
      setSelectedImage(null);
      setFileError(null);
      return;
    }

    const validationError = validateImageFile(file, MAX_BANNER_IMAGE_SIZE);
    if (validationError) {
      setSelectedImage(null);
      setFileError(validationError);
      return;
    }

    setFileError(null);
    setSelectedImage({
      file,
      previewUrl: URL.createObjectURL(file),
    });
  };

  const onSubmit = (data: BannerFormData) => {
    const cleanTitle = data.title?.trim() || null;
    const cleanSubtitle = data.subtitle?.trim() || null;
    const cleanLinkUrl = data.linkUrl?.trim() || null;

    if (isEditing && banner) {
      updateMutation.mutate(
        {
          id: banner.id,
          payload: {
            title: cleanTitle,
            subtitle: cleanSubtitle,
            linkUrl: cleanLinkUrl,
            sortOrder: data.sortOrder,
            isActive: data.isActive,
          },
        },
        {
          onSuccess: () => onOpenChange(false),
        },
      );
      return;
    }

    if (!selectedImage) {
      setFileError("Banner image is required.");
      return;
    }

    createMutation.mutate(
      {
        image: selectedImage.file,
        title: cleanTitle,
        subtitle: cleanSubtitle,
        linkUrl: cleanLinkUrl,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
      },
      {
        onSuccess: () => onOpenChange(false),
      },
    );
  };

  const isPending =
    isSubmitting || createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Banner" : "Add New Banner"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update banner text, link, display order, or visibility."
              : "Upload a promotional banner image (JPEG, PNG, WEBP, GIF, max 15 MB)."}
          </DialogDescription>
        </DialogHeader>

        <form
          id="banner-form"
          className="space-y-4"
          onSubmit={handleSubmit(onSubmit, () => scrollToFirstError("banner-form"))}
          noValidate
        >
          {!isEditing ? (
            <div className="space-y-2">
              <Label htmlFor="banner-image-file">Banner Image *</Label>
              <label
                htmlFor="banner-image-file"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border bg-muted/40 p-4 text-center hover:bg-muted/70"
              >
                {selectedImage ? (
                  <div className="relative h-36 w-full overflow-hidden rounded">
                    <Image
                      src={selectedImage.previewUrl}
                      alt="Selected banner preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <>
                    <ImagePlus className="size-6 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      Click to choose an image (max 15 MB)
                    </span>
                  </>
                )}
                {selectedImage ? (
                  <span className="text-xs font-medium text-foreground">
                    {selectedImage.file.name}
                  </span>
                ) : null}
              </label>
              <input
                id="banner-image-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={handleFileChange}
              />
              {fileError ? (
                <p className="text-xs font-medium text-destructive">{fileError}</p>
              ) : null}
            </div>
          ) : null}

          <InputField
            id="banner-title"
            type="text"
            label="Title (Optional)"
            placeholder="Weekend Fresh Produce Sale"
            error={errors.title?.message}
            {...register("title")}
          />

          <InputField
            id="banner-subtitle"
            type="text"
            label="Subtitle (Optional)"
            placeholder="Up to 25% off organic fruits and vegetables"
            error={errors.subtitle?.message}
            {...register("subtitle")}
          />

          <InputField
            id="banner-link-url"
            type="text"
            label="Target Link URL (Optional)"
            placeholder="/shop or https://..."
            hint="Use a relative path starting with / or an http(s) URL."
            error={errors.linkUrl?.message}
            {...register("linkUrl")}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              id="banner-sort-order"
              type="number"
              min={0}
              max={100}
              label="Sort Order"
              hint="0 appears first (0-100)."
              error={errors.sortOrder?.message}
              {...register("sortOrder", { valueAsNumber: true })}
            />

            <div className="flex items-center gap-2 pt-6">
              <input
                id="banner-is-active"
                type="checkbox"
                className="size-4 rounded border-input accent-primary cursor-pointer"
                {...register("isActive")}
              />
              <Label htmlFor="banner-is-active" className="cursor-pointer">
                Active on storefront
              </Label>
            </div>
          </div>

          <DialogFooter className="bg-modal-footer -mx-6 -mb-6 mt-4 rounded-b-lg border-t border-border px-6 py-4">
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
              {isEditing ? "Save Changes" : "Upload Banner"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
