"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, LoaderCircle, Trash2, X } from "lucide-react";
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
import { toastError } from "@/lib/toast";
import { scrollToFirstError } from "@/lib/utils";
import { brandSchema, type BrandFormData } from "@/modules/zod/brand.model";
import {
  useCreateBrand,
  useDeleteBrandLogo,
  useUpdateBrand,
  useUploadBrandLogo,
} from "@/services/brands/mutations";
import { MAX_BRAND_LOGO_SIZE, type IBrand } from "@/services/brands/types";

export interface BrandFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brand: IBrand | null;
}

export function BrandFormDialog({
  open,
  onOpenChange,
  brand,
}: BrandFormDialogProps) {
  const isEditing = Boolean(brand);
  const createMutation = useCreateBrand();
  const updateMutation = useUpdateBrand();
  const uploadLogoMutation = useUploadBrandLogo();
  const deleteLogoMutation = useDeleteBrandLogo();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [selectedLogo, setSelectedLogo] = useState<{
    file: File;
    previewUrl: string;
  } | null>(null);
  const [removeExistingLogo, setRemoveExistingLogo] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BrandFormData>({
    resolver: zodResolver(brandSchema) as never,
    mode: "onChange",
    defaultValues: {
      name: brand?.name ?? "",
      isActive: brand?.isActive ?? true,
    },
  });

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file, MAX_BRAND_LOGO_SIZE);
    if (validationError) {
      toastError("Invalid logo", validationError);
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;
    setSelectedLogo({ file, previewUrl });
    setRemoveExistingLogo(false);
  };

  const clearSelectedLogo = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setSelectedLogo(null);
  };

  const onSubmit = async (data: BrandFormData) => {
    try {
      let targetBrandId = brand?.id;

      if (isEditing && brand) {
        const hasFieldChanges =
          data.name !== brand.name || data.isActive !== brand.isActive;
        if (hasFieldChanges) {
          await updateMutation.mutateAsync({
            id: brand.id,
            payload: {
              name: data.name,
              isActive: data.isActive,
            },
          });
        }
      } else {
        const created = await createMutation.mutateAsync({
          name: data.name,
          isActive: data.isActive,
        });
        targetBrandId = created.id;
      }

      if (targetBrandId) {
        if (selectedLogo) {
          await uploadLogoMutation.mutateAsync({
            id: targetBrandId,
            logo: selectedLogo.file,
          });
        } else if (isEditing && removeExistingLogo && brand?.logoUrl) {
          await deleteLogoMutation.mutateAsync(targetBrandId);
        }
      }

      onOpenChange(false);
    } catch {
      // Mutation hooks already display toastError notifications
    }
  };

  const isPending =
    isSubmitting ||
    createMutation.isPending ||
    updateMutation.isPending ||
    uploadLogoMutation.isPending ||
    deleteLogoMutation.isPending;

  const displayedLogoUrl =
    selectedLogo?.previewUrl ??
    (!removeExistingLogo ? brand?.logoUrl ?? null : null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Brand" : "Add Brand"}</DialogTitle>
          <DialogDescription>
            Organize products by brand and optionally upload a brand logo.
          </DialogDescription>
        </DialogHeader>

        <form
          id="brand-form"
          className="space-y-4"
          onSubmit={handleSubmit(onSubmit, () => scrollToFirstError("brand-form"))}
          noValidate
        >
          <InputField
            id="brand-name"
            type="text"
            label="Brand Name *"
            placeholder="Organic Valley"
            error={errors.name?.message}
            {...register("name")}
          />

          <div className="space-y-2">
            <Label>Brand Logo (Optional)</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              onChange={handleFileChange}
            />

            <div className="flex items-center gap-4 rounded-md border border-border bg-muted/30 p-3">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                {displayedLogoUrl ? (
                  <Image
                    src={displayedLogoUrl}
                    alt={brand?.name ?? "Brand logo preview"}
                    fill
                    unoptimized
                    className="object-contain p-1"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                    No logo
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isPending}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus className="size-4" />
                  {displayedLogoUrl ? "Change Logo" : "Upload Logo"}
                </Button>

                {selectedLogo ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={isPending}
                    onClick={clearSelectedLogo}
                  >
                    <X className="size-4" />
                    Clear Selection
                  </Button>
                ) : isEditing && brand?.logoUrl && !removeExistingLogo ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={isPending}
                    onClick={() => setRemoveExistingLogo(true)}
                  >
                    <Trash2 className="size-4" />
                    Remove Logo
                  </Button>
                ) : null}

                <p className="w-full text-xs text-muted-foreground">
                  JPEG, PNG, WEBP, or GIF up to 5 MB.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="brand-active"
              type="checkbox"
              className="size-4 cursor-pointer rounded border-input accent-primary"
              {...register("isActive")}
            />
            <Label htmlFor="brand-active" className="cursor-pointer">
              Active (available when assigning products)
            </Label>
          </div>

          <DialogFooter className="-mx-6 -mb-6 mt-4 rounded-b-lg border-t border-border bg-modal-footer px-6 py-4">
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
              {isEditing ? "Save Changes" : "Create Brand"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
