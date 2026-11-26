"use client";

import * as React from "react";
import { LoaderCircle } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { InputField } from "@/components/shared/InputField";
import { SelectField } from "@/components/shared/SelectField";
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
import { Skeleton } from "@/components/ui/skeleton";
import { scrollToFirstError } from "@/lib/utils";
import { productSchema, type ProductFormData } from "@/modules/zod/product.model";
import { useGetAdminBrands } from "@/services/brands/queries";
import { useGetAdminCategories } from "@/services/categories/queries";
import { useGetAdminSuppliers } from "@/services/suppliers/queries";
import {
  useCreateProduct,
  useUpdateProduct,
} from "@/services/products/mutations";
import { useGetAdminProductDetail } from "@/services/products/queries";
import {
  STORAGE_TYPES,
  UNITS_OF_MEASURE,
  type IAdminProduct,
  type IAdminProductSummary,
} from "@/services/products/types";

export interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productSummary: IAdminProductSummary | null;
}

const NONE_OPTION_VALUE = "__NONE__";

function ProductFormBody({
  productDetail,
  onOpenChange,
}: {
  productDetail: IAdminProduct | null;
  onOpenChange: (open: boolean) => void;
}) {
  const isEditing = Boolean(productDetail);
  const { data: leafCategoriesData } = useGetAdminCategories({
    isActive: true,
    isLeaf: true,
    limit: 100,
  });
  const { data: brandsData } = useGetAdminBrands({
    isActive: true,
    limit: 100,
  });
  const { data: suppliersData } = useGetAdminSuppliers({
    isActive: true,
    limit: 100,
  });
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();

  const categoryOptions = (leafCategoriesData?.data ?? []).map((cat) => ({
    value: cat.id,
    label: cat.parent ? `${cat.parent.name} / ${cat.name}` : cat.name,
  }));

  const brandOptions = React.useMemo(() => {
    const activeBrands = brandsData?.data ?? [];
    const options = [
      { value: NONE_OPTION_VALUE, label: "No Brand (Unbranded)" },
      ...activeBrands.map((b) => ({ value: b.id, label: b.name })),
    ];
    if (
      productDetail?.brand &&
      !activeBrands.some((b) => b.id === productDetail.brand?.id)
    ) {
      options.push({
        value: productDetail.brand.id,
        label: `${productDetail.brand.name} (Inactive)`,
      });
    }
    return options;
  }, [brandsData?.data, productDetail]);

  const supplierOptions = React.useMemo(() => {
    const activeSuppliers = suppliersData?.data ?? [];
    const options = [
      { value: NONE_OPTION_VALUE, label: "No Supplier" },
      ...activeSuppliers.map((s) => ({ value: s.id, label: s.name })),
    ];
    if (
      productDetail?.supplier &&
      !activeSuppliers.some((s) => s.id === productDetail.supplier?.id)
    ) {
      options.push({
        value: productDetail.supplier.id,
        label: `${productDetail.supplier.name} (Inactive)`,
      });
    }
    return options;
  }, [suppliersData?.data, productDetail]);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema) as never,
    mode: "onChange",
    defaultValues: {
      name: productDetail?.name ?? "",
      categoryId: productDetail?.categoryId ?? "",
      brandId: productDetail?.brandId ?? "",
      supplierId: productDetail?.supplierId ?? "",
      description: productDetail?.description ?? "",
      barcode: productDetail?.barcode ?? "",
      price: productDetail ? Number(productDetail.price) : 1.0,
      minimumOrderQuantity: productDetail?.minimumOrderQuantity ?? 1,
      maximumOrderQuantity: productDetail?.maximumOrderQuantity ?? 10,
      storageType: productDetail?.storageType ?? "AMBIENT",
      shelfLifeDays: productDetail?.shelfLifeDays ?? undefined,
      unitOfMeasure: productDetail?.unitOfMeasure ?? "PIECE",
      batchTracked: productDetail?.batchTracked ?? false,
      isActive: productDetail?.isActive ?? true,
      isVisible: productDetail?.isVisible ?? true,
    },
  });

  const onSubmit = (data: ProductFormData) => {
    const cleanBrandId = data.brandId?.trim() || undefined;
    const cleanSupplierId = data.supplierId?.trim() || undefined;
    const basePayload = {
      name: data.name,
      categoryId: data.categoryId,
      description: data.description?.trim() || undefined,
      barcode: data.barcode?.trim() || undefined,
      price: data.price,
      minimumOrderQuantity: data.minimumOrderQuantity,
      maximumOrderQuantity: data.maximumOrderQuantity,
      storageType: data.storageType,
      shelfLifeDays: data.shelfLifeDays,
      unitOfMeasure: data.unitOfMeasure,
      batchTracked: data.batchTracked,
      isActive: data.isActive,
      isVisible: data.isVisible,
    };

    if (isEditing && productDetail) {
      updateMutation.mutate(
        {
          id: productDetail.id,
          payload: {
            ...basePayload,
            brandId: cleanBrandId ?? null,
            supplierId: cleanSupplierId ?? null,
          },
        },
        { onSuccess: () => onOpenChange(false) },
      );
      return;
    }

    createMutation.mutate(
      {
        ...basePayload,
        brandId: cleanBrandId,
        supplierId: cleanSupplierId,
      },
      {
        onSuccess: () => onOpenChange(false),
      },
    );
  };

  const isPending =
    isSubmitting || createMutation.isPending || updateMutation.isPending;

  return (
    <form
      id="product-form"
      className="space-y-4"
      onSubmit={handleSubmit(onSubmit, () => scrollToFirstError("product-form"))}
      noValidate
    >
      <InputField
        id="product-name"
        type="text"
        label="Product Name *"
        placeholder="Organic Whole Milk 1L"
        error={errors.name?.message}
        {...register("name")}
      />

      <Controller
        control={control}
        name="categoryId"
        render={({ field }) => (
          <SelectField
            id="product-category"
            label="Category (Leaf & Active) *"
            value={field.value}
            onValueChange={field.onChange}
            options={categoryOptions}
            placeholder={
              categoryOptions.length === 0
                ? "Create an active leaf category first"
                : "Select category"
            }
            error={errors.categoryId?.message}
          />
        )}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="brandId"
          render={({ field }) => (
            <SelectField
              id="product-brand"
              label="Brand (Optional)"
              value={field.value || NONE_OPTION_VALUE}
              onValueChange={(val) =>
                field.onChange(val === NONE_OPTION_VALUE ? "" : val)
              }
              options={brandOptions}
              placeholder="Select brand"
              error={errors.brandId?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="supplierId"
          render={({ field }) => (
            <SelectField
              id="product-supplier"
              label="Supplier (Optional)"
              value={field.value || NONE_OPTION_VALUE}
              onValueChange={(val) =>
                field.onChange(val === NONE_OPTION_VALUE ? "" : val)
              }
              options={supplierOptions}
              placeholder="Select supplier"
              error={errors.supplierId?.message}
            />
          )}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <InputField
          id="product-price"
          type="number"
          step="0.01"
          min="0.01"
          label="Price (£) *"
          error={errors.price?.message}
          {...register("price", { valueAsNumber: true })}
        />

        <Controller
          control={control}
          name="unitOfMeasure"
          render={({ field }) => (
            <SelectField
              id="product-unit"
              label="Unit"
              value={field.value}
              onValueChange={field.onChange}
              options={UNITS_OF_MEASURE.map((u) => ({ value: u, label: u }))}
              error={errors.unitOfMeasure?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="storageType"
          render={({ field }) => (
            <SelectField
              id="product-storage"
              label="Storage"
              value={field.value}
              onValueChange={field.onChange}
              options={STORAGE_TYPES.map((s) => ({ value: s, label: s }))}
              error={errors.storageType?.message}
            />
          )}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <InputField
          id="product-min-qty"
          type="number"
          min={1}
          label="Min Order Qty *"
          error={errors.minimumOrderQuantity?.message}
          {...register("minimumOrderQuantity", { valueAsNumber: true })}
        />

        <InputField
          id="product-max-qty"
          type="number"
          min={1}
          label="Max Order Qty *"
          error={errors.maximumOrderQuantity?.message}
          {...register("maximumOrderQuantity", { valueAsNumber: true })}
        />

        <InputField
          id="product-shelf-life"
          type="number"
          min={1}
          label="Shelf Life (Days)"
          placeholder="Optional"
          error={errors.shelfLifeDays?.message}
          {...register("shelfLifeDays", { valueAsNumber: true })}
        />
      </div>

      <InputField
        id="product-barcode"
        type="text"
        label="Barcode (Optional)"
        placeholder="5012345678900"
        error={errors.barcode?.message}
        {...register("barcode")}
      />

      <InputField
        id="product-description"
        type="text"
        label="Description (Optional)"
        placeholder="Short product description for shoppers"
        error={errors.description?.message}
        {...register("description")}
      />

      <div className="flex flex-wrap gap-6 rounded-md border border-border bg-muted/30 p-3">
        <div className="flex items-center gap-2">
          <input
            id="product-active"
            type="checkbox"
            className="size-4 rounded border-input accent-primary cursor-pointer"
            {...register("isActive")}
          />
          <Label htmlFor="product-active" className="cursor-pointer">
            Active (available for purchase)
          </Label>
        </div>

        <div className="flex items-center gap-2">
          <input
            id="product-visible"
            type="checkbox"
            className="size-4 rounded border-input accent-primary cursor-pointer"
            {...register("isVisible")}
          />
          <Label htmlFor="product-visible" className="cursor-pointer">
            Visible in public catalog
          </Label>
        </div>

        <div className="w-full space-y-1 border-t border-border pt-2">
          <div className="flex items-center gap-2">
            <input
              id="product-batch-tracked"
              type="checkbox"
              className="size-4 rounded border-input accent-primary cursor-pointer"
              {...register("batchTracked")}
            />
            <Label htmlFor="product-batch-tracked" className="cursor-pointer">
              Track expiry by batch (FEFO)
            </Label>
          </div>
          <p className="text-xs text-muted-foreground">
            Requires an expiry date when initializing inventory. Cannot be disabled while active batches exist.
          </p>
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
          {isEditing ? "Save Changes" : "Create Product"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ProductFormDialog({
  open,
  onOpenChange,
  productSummary,
}: ProductFormDialogProps) {
  const isEditing = Boolean(productSummary);
  const { data: detail, isLoading } = useGetAdminProductDetail(
    productSummary?.id ?? "",
    open && isEditing,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Product" : "Add Product"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update pricing, order limits, category, and visibility."
              : "Create a new product inside an active leaf category."}
          </DialogDescription>
        </DialogHeader>

        {isEditing && isLoading ? (
          <div className="space-y-3 py-4">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : (
          <ProductFormBody
            key={detail?.id ?? "new"}
            productDetail={isEditing ? (detail ?? null) : null}
            onOpenChange={onOpenChange}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
