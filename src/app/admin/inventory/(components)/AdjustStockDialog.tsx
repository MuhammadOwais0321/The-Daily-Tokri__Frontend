"use client";

import * as React from "react";
import { LoaderCircle } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { ErrorState } from "@/components/shared/ErrorState";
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
  adjustInventorySchema,
  getTodayDateInputValue,
  type AdjustInventoryFormData,
} from "@/modules/zod/inventory.model";
import { useAdjustInventory } from "@/services/inventory/mutations";
import { useGetAdminInventoryDetail } from "@/services/inventory/queries";
import {
  ADJUSTMENT_REASONS,
  type IInventorySummary,
} from "@/services/inventory/types";

export interface AdjustStockDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventory: IInventorySummary;
}

export function AdjustStockDialog({
  open,
  onOpenChange,
  inventory,
}: AdjustStockDialogProps) {
  const adjustMutation = useAdjustInventory();
  const todayDate = getTodayDateInputValue();

  const {
    data: detail,
    isLoading: isBatchesLoading,
    isError: isBatchesError,
    error: batchesError,
    refetch: refetchBatches,
  } = useGetAdminInventoryDetail(
    inventory.id,
    open && inventory.batchTracked,
  );

  const activeBatches = (detail?.batches ?? []).filter(
    (b) => b.status === "ACTIVE" && b.expiryDate.slice(0, 10) >= todayDate,
  );

  const batchOptions = activeBatches.map((b) => ({
    value: b.id,
    label: `${b.batchCode} — Qty: ${b.qtyOnHand} · Exp: ${b.expiryDate.slice(0, 10)}`,
  }));

  const {
    register,
    control,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdjustInventoryFormData>({
    resolver: zodResolver(adjustInventorySchema) as never,
    mode: "onChange",
    defaultValues: {
      batchId: "",
      quantity: 1,
      reason: "RESTOCK",
      note: "",
    },
  });

  const onSubmit = (data: AdjustInventoryFormData) => {
    if (inventory.batchTracked && !data.batchId) {
      setError("batchId", {
        type: "manual",
        message: "Please select an active batch to adjust",
      });
      return;
    }

    adjustMutation.mutate(
      {
        inventoryId: inventory.id,
        batchId: inventory.batchTracked ? data.batchId : undefined,
        quantity: data.quantity,
        reason: data.reason,
        note: data.note?.trim() || undefined,
      },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  const isPending = isSubmitting || adjustMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adjust Stock — {inventory.productName}</DialogTitle>
          <DialogDescription>
            Current stock on hand: <strong>{inventory.qtyOnHand}</strong>. Use positive values to add or negative values to deduct.
          </DialogDescription>
        </DialogHeader>

        {inventory.batchTracked && isBatchesLoading ? (
          <div className="space-y-3 py-4">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        ) : inventory.batchTracked && isBatchesError ? (
          <ErrorState
            title="Could not load batches"
            message={batchesError.message}
            onRetry={() => void refetchBatches()}
          />
        ) : inventory.batchTracked && activeBatches.length === 0 ? (
          <p className="rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
            No active non-expired batches are available to adjust for this product.
          </p>
        ) : (
          <form
            id="adjust-stock-form"
            className="space-y-4"
            onSubmit={handleSubmit(onSubmit, () =>
              scrollToFirstError("adjust-stock-form"),
            )}
            noValidate
          >
            {inventory.batchTracked ? (
              <Controller
                control={control}
                name="batchId"
                render={({ field }) => (
                  <SelectField
                    id="adjust-batch"
                    label="Batch *"
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                    options={batchOptions}
                    placeholder="Select an active batch"
                    hint="Only active, non-expired batches can be adjusted."
                    error={errors.batchId?.message}
                  />
                )}
              />
            ) : null}

            <Controller
              control={control}
              name="reason"
              render={({ field }) => (
                <SelectField
                  id="adjust-reason"
                  label="Adjustment Reason *"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={ADJUSTMENT_REASONS.map((r) => ({
                    value: r.value,
                    label: r.label,
                  }))}
                  error={errors.reason?.message}
                />
              )}
            />

            <InputField
              id="adjust-quantity"
              type="number"
              label="Quantity Change *"
              hint="Non-zero integer (e.g. 20 or -5). Damage & Return must be negative."
              error={errors.quantity?.message}
              {...register("quantity", { valueAsNumber: true })}
            />

            <InputField
              id="adjust-note"
              type="text"
              label="Note (Optional)"
              placeholder="Reason or supplier reference"
              error={errors.note?.message}
              {...register("note")}
            />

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
                Apply Adjustment
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
