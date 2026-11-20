"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  LoaderCircle,
  MapPin,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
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
import { customerRoutes, publicRoutes } from "@/lib/routes/routes";
import {
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from "@/services/cart/mutations";
import { useGetCart } from "@/services/cart/queries";
import type { ICartItemResponse } from "@/services/cart/types";

function CartSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} className="p-4">
            <div className="flex flex-col gap-4 sm:flex-row">
              <Skeleton className="h-24 w-24 shrink-0 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-8 w-28" />
              </div>
              <Skeleton className="h-6 w-20" />
            </div>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-36" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-6 w-full" />
        </CardContent>
        <CardFooter>
          <Skeleton className="h-10 w-full" />
        </CardFooter>
      </Card>
    </div>
  );
}

interface CartItemRowProps {
  item: ICartItemResponse;
  isUpdating: boolean;
  isRemoving: boolean;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
}

function CartItemRow({
  item,
  isUpdating,
  isRemoving,
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  const { product } = item;
  const isOverLimit = item.isAvailable && item.quantity > item.maxAllowedQuantity;
  const canDecrement =
    !isUpdating &&
    !isRemoving &&
    item.quantity > product.minimumOrderQuantity;
  const canIncrement =
    !isUpdating &&
    !isRemoving &&
    item.isAvailable &&
    item.quantity < item.maxAllowedQuantity;

  const handleDecrement = () => {
    const nextQty = Math.min(
      item.quantity - 1,
      item.maxAllowedQuantity || product.minimumOrderQuantity,
    );
    if (nextQty >= product.minimumOrderQuantity) {
      onUpdateQuantity(item.id, nextQty);
    }
  };

  const handleIncrement = () => {
    const nextQty = item.quantity + 1;
    if (nextQty <= item.maxAllowedQuantity) {
      onUpdateQuantity(item.id, nextQty);
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                <Package className="size-8" />
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <h3 className="font-semibold text-foreground">{product.name}</h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>SKU: {product.sku}</span>
                  <span>·</span>
                  <Badge variant="outline">{product.storageType}</Badge>
                  <StatusBadge status={product.stockStatus} />
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-base font-bold text-foreground">
                  £{item.subtotal}
                </p>
                <p className="text-xs text-muted-foreground">
                  £{item.unitPrice} / {product.unitOfMeasure.toLowerCase()}
                </p>
              </div>
            </div>

            {!item.isAvailable ? (
              <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span>
                  This item is currently unavailable or out of stock. Remove it
                  before proceeding to checkout.
                </span>
              </div>
            ) : isOverLimit ? (
              <div className="flex items-start gap-2 rounded-md border border-status-warning/40 bg-status-warning/10 px-3 py-2 text-xs text-foreground">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-status-warning" />
                <span>
                  Only {item.maxAllowedQuantity} unit
                  {item.maxAllowedQuantity === 1 ? "" : "s"} allowed or in
                  stock. Reduce quantity or remove to continue.
                </span>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-md border border-border bg-background">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-r-none"
                    aria-label={`Decrease quantity of ${product.name}`}
                    disabled={!canDecrement}
                    onClick={handleDecrement}
                  >
                    <Minus className="size-3.5" />
                  </Button>
                  <span className="flex min-w-10 items-center justify-center px-2 text-sm font-medium">
                    {isUpdating ? (
                      <LoaderCircle className="size-3.5 animate-spin text-muted-foreground" />
                    ) : (
                      item.quantity
                    )}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-l-none"
                    aria-label={`Increase quantity of ${product.name}`}
                    disabled={!canIncrement}
                    onClick={handleIncrement}
                  >
                    <Plus className="size-3.5" />
                  </Button>
                </div>

                <span className="text-xs text-muted-foreground">
                  Min {product.minimumOrderQuantity} · Max{" "}
                  {item.maxAllowedQuantity > 0
                    ? item.maxAllowedQuantity
                    : product.maximumOrderQuantity}
                </span>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                disabled={isRemoving || isUpdating}
                onClick={() => onRemove(item.id)}
              >
                {isRemoving ? (
                  <LoaderCircle className="size-3.5 animate-spin" />
                ) : (
                  <Trash2 className="size-3.5" />
                )}
                Remove
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/** Customer shopping cart with live quantity updates and order summary. */
export function CartView() {
  const { data: cart, isLoading, isError, error, refetch } = useGetCart();
  const updateItemMutation = useUpdateCartItem();
  const removeItemMutation = useRemoveCartItem();
  const clearCartMutation = useClearCart();

  const [clearDialogOpen, setClearDialogOpen] = React.useState(false);

  const items = cart?.items ?? [];
  const hasBlockingIssue = items.some(
    (item) => !item.isAvailable || item.quantity > item.maxAllowedQuantity,
  );
  const shippingIsFree = cart ? Number(cart.shippingCost) === 0 : false;

  const handleUpdateQuantity = (itemId: string, quantity: number) => {
    updateItemMutation.mutate({ itemId, payload: { quantity } });
  };

  const handleRemoveItem = (itemId: string) => {
    removeItemMutation.mutate(itemId);
  };

  const handleConfirmClear = () => {
    clearCartMutation.mutate(undefined, {
      onSuccess: () => setClearDialogOpen(false),
    });
  };

  return (
    <main className="space-y-6">
      <PageHeader
        title="Shopping Cart"
        description="Review your basket, adjust quantities, and proceed to checkout."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" asChild>
              <Link href={publicRoutes.shop}>
                <ShoppingBag className="size-4" />
                Continue Shopping
              </Link>
            </Button>
            {items.length > 0 ? (
              <Button
                type="button"
                variant="outline"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                disabled={clearCartMutation.isPending}
                onClick={() => setClearDialogOpen(true)}
              >
                <Trash2 className="size-4" />
                Clear Cart
              </Button>
            ) : null}
          </div>
        }
      />

      {isLoading ? (
        <CartSkeleton />
      ) : isError ? (
        <ErrorState
          title="Could not load shopping cart"
          message={error.message}
          onRetry={() => refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your shopping cart is empty"
          message="Browse fresh groceries in the shop and add items to your basket."
          action={
            <Button variant="cta" asChild>
              <Link href={publicRoutes.shop}>
                <ShoppingBag className="size-4" />
                Browse Shop
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                isUpdating={
                  updateItemMutation.isPending &&
                  updateItemMutation.variables?.itemId === item.id
                }
                isRemoving={
                  removeItemMutation.isPending &&
                  removeItemMutation.variables === item.id
                }
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={handleRemoveItem}
              />
            ))}
          </div>

          <Card className="lg:sticky lg:top-20">
            <CardHeader className="pb-4">
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>
                  Items ({cart?.itemCount ?? 0} product
                  {(cart?.itemCount ?? 0) === 1 ? "" : "s"},{" "}
                  {cart?.totalQuantity ?? 0} units)
                </span>
                <span className="font-medium text-foreground">
                  £{cart?.subtotal}
                </span>
              </div>

              <div className="flex items-center justify-between text-muted-foreground">
                <span>Estimated Delivery</span>
                <span className="font-medium text-foreground">
                  {shippingIsFree ? "Free" : `£${cart?.shippingCost}`}
                </span>
              </div>

              <div className="border-t border-border pt-3">
                <div className="flex items-center justify-between text-base font-bold text-foreground">
                  <span>Grand Total</span>
                  <span>£{cart?.grandTotal}</span>
                </div>
              </div>

              {hasBlockingIssue ? (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
                  Please remove unavailable items or adjust quantities within
                  allowed limits before checking out.
                </div>
              ) : null}
            </CardContent>

            <CardFooter className="flex flex-col gap-2.5">
              {hasBlockingIssue ? (
                <Button variant="cta" className="w-full" disabled>
                  Proceed to Checkout
                  <ArrowRight className="size-4" />
                </Button>
              ) : (
                <Button variant="cta" className="w-full" asChild>
                  <Link href={customerRoutes.checkout}>
                    Proceed to Checkout
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              )}

              <Button variant="outline" className="w-full" asChild>
                <Link href={customerRoutes.addresses}>
                  <MapPin className="size-4" />
                  Manage Delivery Addresses
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={clearDialogOpen}
        onOpenChange={setClearDialogOpen}
        onConfirm={handleConfirmClear}
        title="Clear Shopping Cart"
        description="Are you sure you want to remove all items from your shopping cart?"
        confirmLabel="Clear Cart"
        destructive
        isPending={clearCartMutation.isPending}
      />
    </main>
  );
}
