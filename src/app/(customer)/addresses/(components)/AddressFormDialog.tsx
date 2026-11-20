"use client";

import * as React from "react";
import { LoaderCircle, MapPin } from "lucide-react";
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
import { toastError, toastSuccess } from "@/lib/toast";
import { scrollToFirstError } from "@/lib/utils";
import { addressSchema, type AddressFormData } from "@/modules/zod/address.model";
import {
  useCreateAddress,
  useUpdateAddress,
} from "@/services/addresses/mutations";
import { ADDRESS_LABELS, type IAddress } from "@/services/addresses/types";

const DEFAULT_COORDS = {
  latitude: 51.5072,
  longitude: -0.1276,
};

const FORM_ID = "address-form";

export interface AddressFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  address: IAddress | null;
}

function AddressFormBody({
  address,
  onOpenChange,
}: {
  address: IAddress | null;
  onOpenChange: (open: boolean) => void;
}) {
  const isEditing = Boolean(address);
  const [locating, setLocating] = React.useState(false);

  const createMutation = useCreateAddress();
  const updateMutation = useUpdateAddress();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema) as never,
    mode: "onChange",
    defaultValues: {
      addressLine: address?.addressLine ?? "",
      city: address?.city ?? "",
      county: address?.county ?? "",
      postcode: address?.postcode ?? "",
      latitude: address?.latitude ?? DEFAULT_COORDS.latitude,
      longitude: address?.longitude ?? DEFAULT_COORDS.longitude,
      buildingType: address?.buildingType ?? "",
      label: address?.label ?? "HOME",
      isDefault: address?.isDefault ?? false,
    },
  });

  const handleUseCurrentLocation = () => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      toastError(
        "Geolocation unavailable",
        "Your browser does not support automatic location detection.",
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setValue("latitude", Number(position.coords.latitude.toFixed(6)), {
          shouldValidate: true,
          shouldDirty: true,
        });
        setValue("longitude", Number(position.coords.longitude.toFixed(6)), {
          shouldValidate: true,
          shouldDirty: true,
        });
        setLocating(false);
        toastSuccess("Location updated", "Coordinates filled from your device.");
      },
      (geoError) => {
        setLocating(false);
        toastError(
          "Could not get location",
          geoError.message || "Please enter latitude and longitude manually.",
        );
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const onSubmit = (data: AddressFormData) => {
    const payload = {
      addressLine: data.addressLine.trim(),
      city: data.city.trim(),
      county: data.county.trim(),
      postcode: data.postcode.trim(),
      latitude: data.latitude,
      longitude: data.longitude,
      buildingType: data.buildingType?.trim() || undefined,
      label: data.label,
      isDefault: data.isDefault,
    };

    if (address) {
      updateMutation.mutate(
        { id: address.id, payload },
        { onSuccess: () => onOpenChange(false) },
      );
      return;
    }

    createMutation.mutate(payload, {
      onSuccess: () => onOpenChange(false),
    });
  };

  return (
    <form
      id={FORM_ID}
      onSubmit={handleSubmit(onSubmit, () => scrollToFirstError(FORM_ID))}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="label"
          render={({ field }) => (
            <SelectField
              id="address-label"
              label="Label"
              value={field.value}
              onValueChange={field.onChange}
              options={ADDRESS_LABELS}
              error={errors.label?.message}
              disabled={isPending}
            />
          )}
        />

        <InputField
          id="buildingType"
          label="Building Type"
          placeholder="e.g. House, Flat, Office"
          maxLength={50}
          disabled={isPending}
          error={errors.buildingType?.message}
          {...register("buildingType")}
        />
      </div>

      <InputField
        id="addressLine"
        label="Address Line *"
        placeholder="e.g. 221B Baker Street"
        maxLength={100}
        disabled={isPending}
        error={errors.addressLine?.message}
        {...register("addressLine")}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <InputField
          id="city"
          label="City *"
          placeholder="London"
          maxLength={30}
          disabled={isPending}
          error={errors.city?.message}
          {...register("city")}
        />
        <InputField
          id="county"
          label="County *"
          placeholder="Greater London"
          maxLength={30}
          disabled={isPending}
          error={errors.county?.message}
          {...register("county")}
        />
        <InputField
          id="postcode"
          label="Postcode *"
          placeholder="NW1 6XE"
          maxLength={20}
          disabled={isPending}
          error={errors.postcode?.message}
          {...register("postcode")}
        />
      </div>

      <div className="space-y-3 rounded-md border border-border bg-muted/30 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-foreground">
              Delivery Coordinates
            </p>
            <p className="text-xs text-muted-foreground">
              Used for accurate grocery delivery routing.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleUseCurrentLocation}
            disabled={isPending || locating}
          >
            {locating ? (
              <LoaderCircle className="size-3.5 animate-spin" />
            ) : (
              <MapPin className="size-3.5" />
            )}
            Use Current Location
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InputField
            id="latitude"
            label="Latitude *"
            type="number"
            step="any"
            disabled={isPending}
            error={errors.latitude?.message}
            {...register("latitude", { valueAsNumber: true })}
          />
          <InputField
            id="longitude"
            label="Longitude *"
            type="number"
            step="any"
            disabled={isPending}
            error={errors.longitude?.message}
            {...register("longitude", { valueAsNumber: true })}
          />
        </div>
      </div>

      <label
        htmlFor="isDefault"
        className="flex cursor-pointer items-center gap-2.5 rounded-md border border-border px-3 py-2.5 text-sm"
      >
        <input
          id="isDefault"
          type="checkbox"
          disabled={isPending}
          className="size-4 rounded border-border accent-primary"
          {...register("isDefault")}
        />
        <span>Set as my default delivery address</span>
      </label>

      <DialogFooter className="bg-modal-footer -mx-6 -mb-6 mt-2 rounded-b-lg border-t border-border px-6 py-4">
        <Button
          type="button"
          variant="outline"
          disabled={isPending || isSubmitting}
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isPending || isSubmitting}>
          {isPending || isSubmitting ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : null}
          {isEditing ? "Save Changes" : "Save Address"}
        </Button>
      </DialogFooter>
    </form>
  );
}

/** Create or edit dialog for customer delivery addresses. */
export function AddressFormDialog({
  open,
  onOpenChange,
  address,
}: AddressFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {address ? "Edit Delivery Address" : "Add Delivery Address"}
          </DialogTitle>
          <DialogDescription>
            {address
              ? "Update your saved delivery address details."
              : "Add a new address for faster checkout and delivery."}
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <AddressFormBody
            key={address?.id ?? "new"}
            address={address}
            onOpenChange={onOpenChange}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
