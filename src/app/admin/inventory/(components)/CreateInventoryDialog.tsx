"use client";

import * as React from "react";
import { LoaderCircle } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import { Skeleton } from "@/components/ui/skeleton";
import { scrollToFirstError } from "@/lib/utils";
import {
  createInventorySchema,
  getTodayDateInputValue,
  isTodayOrFutureDateString,
  type CreateInventoryFormData,
} from "@/modules/zod/inventory.model";
import { useCreateInventory } from "@/services/inventory/mutations";
import { useGetAvailableInventoryProducts } from "@/services/inventory/queries";

export interface CreateInventoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateInventoryDialog({
  open,
  onOpenChange,
}: CreateInventoryDialogProps) {
  const { data, isLoading } = useGetAvailableInventoryProducts(open);
  const createMutation = useCreateInventory();
  const todayDate = getTodayDateInputValue();

  const availableProducts = data?.data ?? [];
  const productOptions = availableProducts.map((p) => ({
    value: p.id,
    label: `${p.name} (${p.sku}) — £${p.price}${p.batchTracked ? " [Batch Expiry]" : ""}`,
  }));

  const {
    register,
    control,
    setValue,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateInventoryFormData>({
    resolver: zodResolver(createInventorySchema) as never,
    mode: "onChange",
    defaultValues: {
      productId: "",
      qtyOnHand: 0,
      lowStockThreshold: 10,
      expiryDate: "",
    },
  });

  const selectedProductId = useWatch({ control, name: "productId" });
  const selectedProduct = availableProducts.find((p) => p.id === selectedProductId);
  const isBatchTracked = Boolean(selectedProduct?.batchTracked);

  const onSubmit = (formData: CreateInventoryFormData) => {
    if (isBatchTracked) {
      const expiry = formData.expiryDate?.trim() ?? "";
      if (!expiry) {
        setError("expiryDate", {
          type: "manual",
          message: "Batch expiry date is required for batch-tracked products",
        });
        return;
      }
      if (!isTodayOrFutureDateString(expiry)) {
        setError("expiryDate", {
          type: "manual",
          message: "Expiry date must be today or a future date",
        });
        return;
      }

      createMutation.mutate(
        {
          productId: formData.productId,
          qtyOnHand: formData.qtyOnHand,
          lowStockThreshold: formData.lowStockThreshold,
          batch: { expiryDate: expiry },
        },
        { onSuccess: () => onOpenChange(false) },
      );
      return;
    }

    createMutation.mutate(
      {
        productId: formData.productId,
        qtyOnHand: formData.qtyOnHand,
        lowStockThreshold: formData.lowStockThreshold,
      },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  const isPending = isSubmitting || createMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Initialize Product Inventory</DialogTitle>
          <DialogDescription>
            Select a product without inventory and set its initial stock on hand.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-3 py-4">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        ) : productOptions.length === 0 ? (
          <p className="rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
            All active products already have inventory records. Create a new product first.
          </p>
        ) : (
          <form
            id="create-inventory-form"
            className="space-y-4"
            onSubmit={handleSubmit(onSubmit, () =>
              scrollToFirstError("create-inventory-form"),
            )}
            noValidate
          >
            <Controller
              control={control}
              name="productId"
              render={({ field }) => (
                <SelectField
                  id="inventory-product"
                  label="Product *"
                  value={field.value}
                  onValueChange={(val) => {
                    field.onChange(val);
                    const nextProduct = availableProducts.find((p) => p.id === val);
                    if (!nextProduct?.batchTracked) {
                      setValue("expiryDate", "");
                      clearErrors("expiryDate");
                    }
                  }}
                  options={productOptions}
                  placeholder="Select a product"
                  error={errors.productId?.message}
                />
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <InputField
                id="inventory-initial-qty"
                type="number"
                min={0}
                label="Initial Quantity *"
                error={errors.qtyOnHand?.message}
                {...register("qtyOnHand", { valueAsNumber: true })}
              />

              <InputField
                id="inventory-threshold"
                type="number"
                min={0}
                label="Low Stock Threshold *"
                error={errors.lowStockThreshold?.message}
                {...register("lowStockThreshold", { valueAsNumber: true })}
              />
            </div>

            {isBatchTracked ? (
              <InputField
                id="inventory-expiry-date"
                type="date"
                min={todayDate}
                label="Initial Batch Expiry Date *"
                hint="Required because this product uses batch expiry tracking (FEFO)."
                error={errors.expiryDate?.message}
                {...register("expiryDate")}
              />
            ) : null}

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
                Create Inventory
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
