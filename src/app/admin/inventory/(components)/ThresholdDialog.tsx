"use client";

import * as React from "react";
import { LoaderCircle } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { scrollToFirstError } from "@/lib/utils";
import {
  updateThresholdSchema,
  type UpdateThresholdFormData,
} from "@/modules/zod/inventory.model";
import { useUpdateInventoryThreshold } from "@/services/inventory/mutations";
import type { IInventorySummary } from "@/services/inventory/types";

export interface ThresholdDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventory: IInventorySummary;
}

export function ThresholdDialog({
  open,
  onOpenChange,
  inventory,
}: ThresholdDialogProps) {
  const updateMutation = useUpdateInventoryThreshold();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateThresholdFormData>({
    resolver: zodResolver(updateThresholdSchema) as never,
    mode: "onChange",
    defaultValues: {
      lowStockThreshold: inventory.lowStockThreshold,
    },
  });

  const onSubmit = (data: UpdateThresholdFormData) => {
    updateMutation.mutate(
      {
        id: inventory.id,
        payload: { lowStockThreshold: data.lowStockThreshold },
      },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  const isPending = isSubmitting || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Low Stock Threshold — {inventory.productName}</DialogTitle>
          <DialogDescription>
            Stock status becomes LOW_STOCK when quantity is at or below this threshold.
          </DialogDescription>
        </DialogHeader>

        <form
          id="threshold-form"
          className="space-y-4"
          onSubmit={handleSubmit(onSubmit, () =>
            scrollToFirstError("threshold-form"),
          )}
          noValidate
        >
          <InputField
            id="low-stock-threshold"
            type="number"
            min={0}
            label="Low Stock Threshold *"
            error={errors.lowStockThreshold?.message}
            {...register("lowStockThreshold", { valueAsNumber: true })}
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
              Save Threshold
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
