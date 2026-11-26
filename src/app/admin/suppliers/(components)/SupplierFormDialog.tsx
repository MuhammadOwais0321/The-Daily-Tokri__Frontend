"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Mail, MapPin, Phone, User as UserIcon } from "lucide-react";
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
import { scrollToFirstError } from "@/lib/utils";
import { supplierSchema, type SupplierFormData } from "@/modules/zod/supplier.model";
import {
  useCreateSupplier,
  useUpdateSupplier,
} from "@/services/suppliers/mutations";
import type { ISupplier } from "@/services/suppliers/types";

export interface SupplierFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplier: ISupplier | null;
}

export function SupplierFormDialog({
  open,
  onOpenChange,
  supplier,
}: SupplierFormDialogProps) {
  const isEditing = Boolean(supplier);
  const createMutation = useCreateSupplier();
  const updateMutation = useUpdateSupplier();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SupplierFormData>({
    resolver: zodResolver(supplierSchema) as never,
    mode: "onChange",
    defaultValues: {
      name: supplier?.name ?? "",
      email: supplier?.email ?? "",
      phone: supplier?.phone ?? "",
      contactPerson: supplier?.contactPerson ?? "",
      address: supplier?.address ?? "",
      isActive: supplier?.isActive ?? true,
    },
  });

  const onSubmit = (data: SupplierFormData) => {
    const cleanContact = data.contactPerson?.trim() ?? "";
    const cleanAddress = data.address?.trim() ?? "";

    if (isEditing && supplier) {
      updateMutation.mutate(
        {
          id: supplier.id,
          payload: {
            name: data.name.trim(),
            email: data.email.trim().toLowerCase(),
            phone: data.phone.trim(),
            contactPerson: cleanContact,
            address: cleanAddress,
            isActive: data.isActive,
          },
        },
        { onSuccess: () => onOpenChange(false) },
      );
      return;
    }

    createMutation.mutate(
      {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim(),
        contactPerson: cleanContact || undefined,
        address: cleanAddress || undefined,
        isActive: data.isActive,
      },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  const isPending =
    isSubmitting || createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Supplier" : "Add Supplier"}
          </DialogTitle>
          <DialogDescription>
            Store supplier contact details for product sourcing and inventory tracking.
          </DialogDescription>
        </DialogHeader>

        <form
          id="supplier-form"
          className="space-y-4"
          onSubmit={handleSubmit(onSubmit, () => scrollToFirstError("supplier-form"))}
          noValidate
        >
          <InputField
            id="supplier-name"
            type="text"
            label="Supplier Name *"
            placeholder="Fresh Farms Wholesale Ltd"
            maxLength={100}
            disabled={isPending}
            error={errors.name?.message}
            {...register("name")}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              id="supplier-email"
              type="email"
              label="Email Address *"
              placeholder="orders@freshfarms.co.uk"
              maxLength={255}
              disabled={isPending}
              leftIcon={<Mail className="size-4" />}
              error={errors.email?.message}
              {...register("email")}
            />

            <InputField
              id="supplier-phone"
              type="tel"
              label="Phone Number *"
              placeholder="+44 20 7946 0921"
              maxLength={20}
              disabled={isPending}
              leftIcon={<Phone className="size-4" />}
              error={errors.phone?.message}
              {...register("phone")}
            />
          </div>

          <InputField
            id="supplier-contact"
            type="text"
            label="Contact Person (Optional)"
            placeholder="Sarah Jenkins"
            maxLength={100}
            disabled={isPending}
            leftIcon={<UserIcon className="size-4" />}
            error={errors.contactPerson?.message}
            {...register("contactPerson")}
          />

          <InputField
            id="supplier-address"
            type="text"
            label="Address (Optional)"
            placeholder="Unit 14, Wholesale Market, London E10 5QS"
            maxLength={255}
            disabled={isPending}
            leftIcon={<MapPin className="size-4" />}
            error={errors.address?.message}
            {...register("address")}
          />

          <div className="flex items-center gap-2">
            <input
              id="supplier-active"
              type="checkbox"
              className="size-4 cursor-pointer rounded border-input accent-primary"
              disabled={isPending}
              {...register("isActive")}
            />
            <Label htmlFor="supplier-active" className="cursor-pointer">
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
              {isEditing ? "Save Changes" : "Create Supplier"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
