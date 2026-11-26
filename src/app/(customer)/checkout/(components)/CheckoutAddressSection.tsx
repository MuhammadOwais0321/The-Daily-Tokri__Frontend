"use client";

import Link from "next/link";
import { CalendarClock, Check, MapPin, Plus, Store, Truck } from "lucide-react";
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
} from "react-hook-form";
import { InputField } from "@/components/shared/InputField";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { customerRoutes } from "@/lib/routes/routes";
import { cn } from "@/lib/utils";
import type { CheckoutFormData } from "@/modules/zod/order.model";
import type { IAddress } from "@/services/addresses/types";

export interface CheckoutAddressSectionProps {
  deliveryType: "DELIVERY" | "PICKUP";
  addressMode: "saved" | "inline";
  selectedAddressId?: string;
  addresses: IAddress[];
  addressesLoading: boolean;
  register: UseFormRegister<CheckoutFormData>;
  setValue: UseFormSetValue<CheckoutFormData>;
  errors: FieldErrors<CheckoutFormData>;
  disabled?: boolean;
}

function getMinLocalDateTime(): string {
  const date = new Date(Date.now() + 15 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function CheckoutAddressSection({
  deliveryType,
  addressMode,
  selectedAddressId,
  addresses,
  addressesLoading,
  register,
  setValue,
  errors,
  disabled = false,
}: CheckoutAddressSectionProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">1. Fulfillment Method</CardTitle>
          <CardDescription>
            Choose home delivery or schedule a store pickup.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              setValue("deliveryType", "DELIVERY", { shouldValidate: true })
            }
            className={cn(
              "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors",
              deliveryType === "DELIVERY"
                ? "border-primary bg-primary/5"
                : "border-border hover:bg-accent/50",
            )}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Truck className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">Delivery</p>
              <p className="text-xs text-muted-foreground">
                Deliver groceries directly to your address.
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              setValue("deliveryType", "PICKUP", { shouldValidate: true })
            }
            className={cn(
              "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors",
              deliveryType === "PICKUP"
                ? "border-primary bg-primary/5"
                : "border-border hover:bg-accent/50",
            )}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Store className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">
                Store Pickup
              </p>
              <p className="text-xs text-muted-foreground">
                Collect your order at a scheduled time.
              </p>
            </div>
          </button>
        </CardContent>
      </Card>

      {deliveryType === "DELIVERY" ? (
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base">2. Delivery Address</CardTitle>
              <CardDescription>
                Pick a saved address or enter a one-time delivery address.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href={customerRoutes.addresses}>
                <MapPin className="size-4" />
                Manage Addresses
              </Link>
            </Button>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant={addressMode === "saved" ? "default" : "outline"}
                disabled={disabled}
                onClick={() =>
                  setValue("addressMode", "saved", { shouldValidate: true })
                }
              >
                Saved Address ({addresses.length})
              </Button>
              <Button
                type="button"
                size="sm"
                variant={addressMode === "inline" ? "default" : "outline"}
                disabled={disabled}
                onClick={() =>
                  setValue("addressMode", "inline", { shouldValidate: true })
                }
              >
                <Plus className="size-4" />
                Enter New Address
              </Button>
            </div>

            {addressMode === "saved" ? (
              <div className="space-y-3">
                {addressesLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-20 w-full rounded-lg" />
                    <Skeleton className="h-20 w-full rounded-lg" />
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                    You have no saved addresses yet. Switch to{" "}
                    <button
                      type="button"
                      className="font-medium text-primary underline"
                      onClick={() =>
                        setValue("addressMode", "inline", {
                          shouldValidate: true,
                        })
                      }
                    >
                      Enter New Address
                    </button>{" "}
                    or add one in your address book.
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {addresses.map((addr) => {
                      const isSelected = selectedAddressId === addr.id;
                      return (
                        <button
                          key={addr.id}
                          type="button"
                          disabled={disabled}
                          onClick={() =>
                            setValue("addressId", addr.id, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            "flex flex-col gap-1.5 rounded-lg border p-3.5 text-left transition-colors",
                            isSelected
                              ? "border-primary bg-primary/5"
                              : "border-border hover:bg-accent/50",
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <Badge variant="secondary">{addr.label}</Badge>
                              {addr.isDefault ? (
                                <Badge variant="success">Default</Badge>
                              ) : null}
                            </div>
                            {isSelected ? (
                              <Check className="size-4 text-primary" />
                            ) : null}
                          </div>
                          <p className="text-sm font-medium text-foreground">
                            {addr.addressLine}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {addr.city}, {addr.county}, {addr.postcode}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
                {errors.addressId ? (
                  <p className="text-xs font-medium text-destructive">
                    {errors.addressId.message}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <InputField
                    id="shipping-address-line"
                    label="Address Line"
                    placeholder="221B Baker Street"
                    maxLength={100}
                    disabled={disabled}
                    error={errors.shippingAddress?.addressLine?.message}
                    {...register("shippingAddress.addressLine")}
                  />
                </div>
                <InputField
                  id="shipping-city"
                  label="City"
                  placeholder="London"
                  maxLength={30}
                  disabled={disabled}
                  error={errors.shippingAddress?.city?.message}
                  {...register("shippingAddress.city")}
                />
                <InputField
                  id="shipping-county"
                  label="County"
                  placeholder="Greater London"
                  maxLength={30}
                  disabled={disabled}
                  error={errors.shippingAddress?.county?.message}
                  {...register("shippingAddress.county")}
                />
                <InputField
                  id="shipping-postcode"
                  label="Postcode"
                  placeholder="NW1 6XE"
                  maxLength={20}
                  disabled={disabled}
                  error={errors.shippingAddress?.postcode?.message}
                  {...register("shippingAddress.postcode")}
                />
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">2. Schedule Store Pickup</CardTitle>
            <CardDescription>
              Select a future date and time when you will collect your order.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InputField
              id="pickup-scheduled-at"
              type="datetime-local"
              label="Pickup Date & Time"
              min={getMinLocalDateTime()}
              disabled={disabled}
              leftIcon={<CalendarClock className="size-4" />}
              error={errors.pickupScheduledAt?.message}
              {...register("pickupScheduledAt")}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
