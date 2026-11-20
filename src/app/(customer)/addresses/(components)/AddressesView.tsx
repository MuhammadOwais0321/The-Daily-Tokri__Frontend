"use client";

import * as React from "react";
import {
  Briefcase,
  Home,
  LoaderCircle,
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  useDeleteAddress,
  useSetDefaultAddress,
} from "@/services/addresses/mutations";
import { useGetAddresses } from "@/services/addresses/queries";
import { ADDRESS_LABELS, type AddressLabel, type IAddress } from "@/services/addresses/types";
import { AddressFormDialog } from "./AddressFormDialog";

function getLabelMeta(label: AddressLabel) {
  const display = ADDRESS_LABELS.find((item) => item.value === label)?.label ?? label;
  if (label === "WORK") {
    return { label: display, Icon: Briefcase };
  }
  if (label === "HOME") {
    return { label: display, Icon: Home };
  }
  return { label: display, Icon: MapPin };
}

function AddressesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index}>
          <CardHeader className="space-y-2 pb-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="h-5 w-48" />
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-28" />
          </CardContent>
          <CardFooter className="gap-2">
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-8 w-18" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

/** Interactive customer address book with CRUD and default selection. */
export function AddressesView() {
  const { data: addresses, isLoading, isError, error, refetch } = useGetAddresses();
  const setDefaultMutation = useSetDefaultAddress();
  const deleteMutation = useDeleteAddress();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingAddress, setEditingAddress] = React.useState<IAddress | null>(null);
  const [deletingAddress, setDeletingAddress] = React.useState<IAddress | null>(null);

  const handleOpenCreate = () => {
    setEditingAddress(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (address: IAddress) => {
    setEditingAddress(address);
    setFormOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingAddress) return;
    deleteMutation.mutate(deletingAddress.id, {
      onSuccess: () => setDeletingAddress(null),
    });
  };

  return (
    <main className="space-y-6">
      <PageHeader
        title="Address Book"
        description="Manage your saved delivery addresses and default checkout location."
        actions={
          <Button variant="cta" onClick={handleOpenCreate}>
            <Plus className="size-4" />
            Add Address
          </Button>
        }
      />

      {isLoading ? (
        <AddressesSkeleton />
      ) : isError ? (
        <ErrorState
          title="Could not load addresses"
          message={error.message}
          onRetry={() => refetch()}
        />
      ) : !addresses || addresses.length === 0 ? (
        <EmptyState
          title="No saved addresses yet"
          message="Add a delivery address so you can place grocery orders faster at checkout."
          action={
            <Button variant="cta" onClick={handleOpenCreate}>
              <Plus className="size-4" />
              Add Your First Address
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {addresses.map((address) => {
            const { label, Icon } = getLabelMeta(address.label);
            const isSettingDefault =
              setDefaultMutation.isPending &&
              setDefaultMutation.variables === address.id;

            return (
              <Card
                key={address.id}
                className={cn(
                  "flex flex-col justify-between transition-colors",
                  address.isDefault && "border-primary/50 bg-primary/5",
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="gap-1">
                        <Icon className="size-3" />
                        {label}
                      </Badge>
                      {address.buildingType ? (
                        <Badge variant="outline">{address.buildingType}</Badge>
                      ) : null}
                    </div>
                    {address.isDefault ? (
                      <Badge variant="success" className="gap-1">
                        <Star className="size-3 fill-current" />
                        Default
                      </Badge>
                    ) : null}
                  </div>
                  <CardTitle className="pt-2 text-base">
                    {address.addressLine}
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-1 text-sm text-muted-foreground">
                  <p>
                    {address.city}, {address.county}
                  </p>
                  <p className="font-medium text-foreground">{address.postcode}</p>
                  {address.latitude !== null && address.longitude !== null ? (
                    <p className="pt-1 text-xs text-muted-foreground">
                      Coordinates: {address.latitude.toFixed(4)},{" "}
                      {address.longitude.toFixed(4)}
                    </p>
                  ) : null}
                </CardContent>

                <CardFooter className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
                  {!address.isDefault ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={setDefaultMutation.isPending}
                      onClick={() => setDefaultMutation.mutate(address.id)}
                    >
                      {isSettingDefault ? (
                        <LoaderCircle className="size-3.5 animate-spin" />
                      ) : (
                        <Star className="size-3.5" />
                      )}
                      Set as Default
                    </Button>
                  ) : null}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenEdit(address)}
                  >
                    <Pencil className="size-3.5" />
                    Edit
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setDeletingAddress(address)}
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <AddressFormDialog
        open={formOpen}
        onOpenChange={(nextOpen) => {
          setFormOpen(nextOpen);
          if (!nextOpen) {
            setEditingAddress(null);
          }
        }}
        address={editingAddress}
      />

      <ConfirmDialog
        open={Boolean(deletingAddress)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setDeletingAddress(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Delivery Address"
        description={
          deletingAddress
            ? `Are you sure you want to remove "${deletingAddress.addressLine}, ${deletingAddress.postcode}" from your address book?`
            : "Are you sure you want to remove this address?"
        }
        confirmLabel="Delete Address"
        destructive
        isPending={deleteMutation.isPending}
      />
    </main>
  );
}
