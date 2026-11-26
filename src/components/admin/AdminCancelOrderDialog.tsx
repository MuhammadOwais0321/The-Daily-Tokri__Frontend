"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, LoaderCircle } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import { cn } from "@/lib/utils";
import {
  adminCancelOrderSchema,
  type AdminCancelOrderFormData,
} from "@/modules/zod/order.model";
import { useCancelAdminOrder } from "@/services/orders/mutations";
import {
  ADMIN_CANCEL_REASON_OPTIONS,
  type IOrderResponse,
} from "@/services/orders/types";

export interface AdminCancelOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Pick<IOrderResponse, "id" | "orderNumber" | "paymentStatus" | "total"> | null;
  onCancelled?: (order: IOrderResponse) => void;
}

function AdminCancelOrderFormBody({
  order,
  onOpenChange,
  onCancelled,
}: {
  order: Pick<IOrderResponse, "id" | "orderNumber" | "paymentStatus" | "total">;
  onOpenChange: (open: boolean) => void;
  onCancelled?: (order: IOrderResponse) => void;
}) {
  const cancelMutation = useCancelAdminOrder();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminCancelOrderFormData>({
    resolver: zodResolver(adminCancelOrderSchema) as never,
    mode: "onChange",
    defaultValues: {
      reason: "CUSTOMER_REQUEST",
      note: "",
    },
  });

  const selectedReason = useWatch({ control, name: "reason" });
  const isPending = cancelMutation.isPending || isSubmitting;

  const onSubmit = async (data: AdminCancelOrderFormData) => {
    const updated = await cancelMutation.mutateAsync({
      id: order.id,
      payload: {
        reason: data.reason,
        ...(data.note?.trim() ? { note: data.note.trim() } : {}),
      },
    });
    onOpenChange(false);
    onCancelled?.(updated);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {order.paymentStatus === "PAID" ? (
        <div className="flex items-start gap-2 rounded-md border border-border bg-status-warning/60 p-3 text-xs text-status-warning-foreground">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>
            This order is paid (£{order.total}). Cancelling will restore stock
            and queue an automatic refund (`REFUND_PENDING` → `CANCELLED`).
          </span>
        </div>
      ) : null}

      <Controller
        control={control}
        name="reason"
        render={({ field }) => (
          <SelectField
            id="admin-cancel-order-reason"
            label="Cancellation Reason"
            value={field.value}
            onValueChange={field.onChange}
            options={ADMIN_CANCEL_REASON_OPTIONS}
            error={errors.reason?.message}
            disabled={isPending}
          />
        )}
      />

      <div className="space-y-1.5">
        <Label htmlFor="admin-cancel-order-note">
          Note {selectedReason === "OTHER" ? "(Required)" : "(Optional)"}
        </Label>
        <textarea
          id="admin-cancel-order-note"
          rows={3}
          maxLength={500}
          disabled={isPending}
          placeholder={
            selectedReason === "OTHER"
              ? "Explain why this order is being cancelled..."
              : "Optional internal or customer-facing note..."
          }
          aria-invalid={Boolean(errors.note)}
          className={cn(
            "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
          )}
          {...register("note")}
        />
        {errors.note ? (
          <p className="text-xs font-medium text-destructive">
            {errors.note.message}
          </p>
        ) : null}
      </div>

      <DialogFooter className="bg-modal-footer -mx-6 -mb-6 mt-2 rounded-b-lg border-t border-border px-6 py-4">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => onOpenChange(false)}
        >
          Keep Order
        </Button>
        <Button type="submit" variant="destructive" disabled={isPending}>
          {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
          Cancel Order
        </Button>
      </DialogFooter>
    </form>
  );
}

export function AdminCancelOrderDialog({
  open,
  onOpenChange,
  order,
  onCancelled,
}: AdminCancelOrderDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Admin Cancel Order {order ? `#${order.orderNumber}` : ""}
          </DialogTitle>
          <DialogDescription>
            Cancel this order at a pre-delivery stage and restore reserved
            inventory.
          </DialogDescription>
        </DialogHeader>
        {order ? (
          <AdminCancelOrderFormBody
            key={order.id}
            order={order}
            onOpenChange={onOpenChange}
            onCancelled={onCancelled}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
