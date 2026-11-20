"use client";

import * as React from "react";
import { useState } from "react";
import { CalendarClock, LoaderCircle, Pencil, Plus } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { InputField } from "@/components/shared/InputField";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  addInventoryBatchSchema,
  getTodayDateInputValue,
  updateBatchExpirySchema,
  type AddInventoryBatchFormData,
  type UpdateBatchExpiryFormData,
} from "@/modules/zod/inventory.model";
import {
  useCreateBatch,
  useUpdateBatchExpiry,
} from "@/services/batches/mutations";
import { useGetAdminInventoryDetail } from "@/services/inventory/queries";
import type {
  IInventoryBatch,
  IInventorySummary,
} from "@/services/inventory/types";

export interface InventoryBatchesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventory: IInventorySummary;
}

function AddBatchForm({
  inventoryId,
  onDone,
}: {
  inventoryId: string;
  onDone: () => void;
}) {
  const addMutation = useCreateBatch();
  const todayDate = getTodayDateInputValue();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddInventoryBatchFormData>({
    resolver: zodResolver(addInventoryBatchSchema) as never,
    mode: "onChange",
    defaultValues: {
      qtyOnHand: 1,
      expiryDate: todayDate,
      note: "",
    },
  });

  const onSubmit = (data: AddInventoryBatchFormData) => {
    addMutation.mutate(
      {
        inventoryId,
        qtyOnHand: data.qtyOnHand,
        expiryDate: data.expiryDate,
        note: data.note?.trim() || undefined,
      },
      { onSuccess: onDone },
    );
  };

  const isPending = isSubmitting || addMutation.isPending;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-3 rounded-md border border-border bg-muted/30 p-3"
      noValidate
    >
      <p className="text-sm font-semibold text-foreground">Add New Batch</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <InputField
          id="new-batch-qty"
          type="number"
          min={1}
          label="Batch Quantity *"
          error={errors.qtyOnHand?.message}
          {...register("qtyOnHand", { valueAsNumber: true })}
        />

        <InputField
          id="new-batch-expiry-date"
          type="date"
          min={todayDate}
          label="Expiry Date *"
          error={errors.expiryDate?.message}
          {...register("expiryDate")}
        />
      </div>

      <InputField
        id="new-batch-note"
        type="text"
        label="Note (Optional)"
        placeholder="Supplier lot or delivery reference"
        error={errors.note?.message}
        {...register("note")}
      />

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={onDone}
        >
          Cancel
        </Button>
        <Button type="submit" size="sm" variant="cta" disabled={isPending}>
          {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
          Add Batch
        </Button>
      </div>
    </form>
  );
}

function BatchExpiryEditForm({
  batch,
  onDone,
}: {
  batch: IInventoryBatch;
  onDone: () => void;
}) {
  const updateMutation = useUpdateBatchExpiry();
  const todayDate = getTodayDateInputValue();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateBatchExpiryFormData>({
    resolver: zodResolver(updateBatchExpirySchema) as never,
    mode: "onChange",
    defaultValues: {
      expiryDate: batch.expiryDate.slice(0, 10),
    },
  });

  const onSubmit = (data: UpdateBatchExpiryFormData) => {
    updateMutation.mutate(
      {
        id: batch.id,
        payload: {
          expiryDate: data.expiryDate,
        },
      },
      { onSuccess: onDone },
    );
  };

  const isPending = isSubmitting || updateMutation.isPending;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-3 rounded-md border border-border bg-muted/30 p-3 sm:flex-row sm:items-end"
      noValidate
    >
      <div className="flex-1">
        <InputField
          id="edit-batch-expiry-date"
          type="date"
          min={todayDate}
          label={`Update Expiry — ${batch.batchCode}`}
          error={errors.expiryDate?.message}
          {...register("expiryDate")}
        />
      </div>
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={onDone}
        >
          Cancel
        </Button>
        <Button type="submit" size="sm" variant="cta" disabled={isPending}>
          {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
          Save Expiry
        </Button>
      </div>
    </form>
  );
}

export function InventoryBatchesDialog({
  open,
  onOpenChange,
  inventory,
}: InventoryBatchesDialogProps) {
  const [addingBatch, setAddingBatch] = useState(false);
  const [editingBatch, setEditingBatch] = useState<IInventoryBatch | null>(null);
  const todayDate = getTodayDateInputValue();

  const { data, isLoading, isError, error, refetch } =
    useGetAdminInventoryDetail(inventory.id, open);

  const batches = data?.batches ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarClock className="size-5 text-primary" />
            Batches & Expiry — {inventory.productName}
          </DialogTitle>
          <DialogDescription>
            Batches are allocated earliest-expiry-first (FEFO). Past-due active batches are automatically expired by the system.
          </DialogDescription>
        </DialogHeader>

        {inventory.batchTracked && !addingBatch ? (
          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              variant="cta"
              onClick={() => {
                setEditingBatch(null);
                setAddingBatch(true);
              }}
            >
              <Plus className="size-4" />
              Add Batch
            </Button>
          </div>
        ) : null}

        {addingBatch ? (
          <AddBatchForm
            inventoryId={inventory.id}
            onDone={() => setAddingBatch(false)}
          />
        ) : null}

        {isLoading ? (
          <TableSkeleton rows={4} columns={4} />
        ) : isError ? (
          <ErrorState
            title="Could not load batches"
            message={error.message}
            onRetry={() => void refetch()}
          />
        ) : batches.length === 0 ? (
          <EmptyState
            title="No batches found"
            message="Use Add Batch above to record a new stock batch with an expiry date."
          />
        ) : (
          <div className="space-y-4">
            {editingBatch ? (
              <BatchExpiryEditForm
                key={editingBatch.id}
                batch={editingBatch}
                onDone={() => setEditingBatch(null)}
              />
            ) : null}

            <div className="rounded-md border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Batch Code</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {batches.map((batch) => {
                    const expiryStr = batch.expiryDate.slice(0, 10);
                    const isPastDue =
                      batch.status === "ACTIVE" && expiryStr < todayDate;
                    return (
                      <TableRow key={batch.id}>
                        <TableCell className="font-mono text-xs font-medium">
                          {batch.batchCode}
                        </TableCell>
                        <TableCell className="font-mono font-semibold">
                          {batch.qtyOnHand}
                        </TableCell>
                        <TableCell className="text-sm">
                          <span>{expiryStr}</span>
                          {isPastDue ? (
                            <span className="ml-2 text-xs font-medium text-destructive">
                              (Past due)
                            </span>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={batch.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          {batch.status === "ACTIVE" ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setAddingBatch(false);
                                setEditingBatch(batch);
                              }}
                            >
                              <Pencil className="size-3.5" />
                              Edit Expiry
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
