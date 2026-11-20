"use client";

import { useState } from "react";
import Image from "next/image";
import { LoaderCircle, Minus, Package, Plus, ShoppingCart } from "lucide-react";
import { ErrorState } from "@/components/shared/ErrorState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useGetPublicProductDetail } from "@/services/products/queries";

export interface ProductDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  onAddToCart: (productId: string, quantity: number) => void;
  isAdding?: boolean;
  isAdmin?: boolean;
}

export function ProductDetailDialog({
  open,
  onOpenChange,
  productId,
  onAddToCart,
  isAdding = false,
  isAdmin = false,
}: ProductDetailDialogProps) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantityOverride, setQuantityOverride] = useState<number | null>(null);

  const { data: product, isLoading, isError, error, refetch } =
    useGetPublicProductDetail(productId, open);

  const minQty = product?.minimumOrderQuantity ?? 1;
  const maxQty = product?.maximumOrderQuantity ?? 10;
  const quantity = Math.min(maxQty, Math.max(minQty, quantityOverride ?? minQty));
  const isOutOfStock = product?.stockStatus === "OUT_OF_STOCK";

  const images = product?.images ?? [];
  const activeImage = images[selectedImageIdx] ?? images[0] ?? null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        {isLoading ? (
          <div className="space-y-4 py-2">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-64 w-full rounded-lg" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : isError || !product ? (
          <ErrorState
            title="Could not load product details"
            message={error?.message ?? "Product not found"}
            onRetry={() => void refetch()}
          />
        ) : (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                {product.category ? (
                  <Badge variant="secondary">{product.category.name}</Badge>
                ) : null}
                {product.stockStatus ? (
                  <StatusBadge status={product.stockStatus} />
                ) : null}
                <Badge variant="outline">{product.storageType}</Badge>
              </div>
              <DialogTitle className="text-xl">{product.name}</DialogTitle>
              <DialogDescription className="font-mono text-xs">
                SKU: {product.sku} · Unit: {product.unitOfMeasure}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2.5">
                <div className="relative h-60 w-full overflow-hidden rounded-lg border border-border bg-muted">
                  {activeImage ? (
                    <Image
                      src={activeImage.url}
                      alt={activeImage.altText || product.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      <Package className="size-12" />
                    </div>
                  )}
                </div>

                {images.length > 1 ? (
                  <div className="flex gap-2">
                    {images.map((img, idx) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setSelectedImageIdx(idx)}
                        className={cn(
                          "relative size-14 overflow-hidden rounded-md border bg-muted cursor-pointer",
                          idx === selectedImageIdx
                            ? "border-primary ring-2 ring-primary/40"
                            : "border-border opacity-75 hover:opacity-100",
                        )}
                      >
                        <Image
                          src={img.url}
                          alt={img.altText || `${product.name} ${idx + 1}`}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      £{product.price}
                      <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                        / {product.unitOfMeasure.toLowerCase()}
                      </span>
                    </p>
                  </div>

                  {product.description ? (
                    <p className="text-sm text-muted-foreground">
                      {product.description}
                    </p>
                  ) : (
                    <p className="text-sm italic text-muted-foreground">
                      No additional description provided.
                    </p>
                  )}

                  <dl className="grid grid-cols-2 gap-2 rounded-md border border-border bg-muted/30 p-3 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Order Limits</dt>
                      <dd className="font-medium text-foreground">
                        {minQty} – {maxQty} units
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Storage</dt>
                      <dd className="font-medium text-foreground">
                        {product.storageType}
                      </dd>
                    </div>
                    {product.shelfLifeDays ? (
                      <div>
                        <dt className="text-muted-foreground">Typical Shelf Life</dt>
                        <dd className="font-medium text-foreground">
                          {product.shelfLifeDays} days
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                </div>

                <div className="space-y-3 border-t border-border pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-foreground">
                      Quantity
                    </span>
                    <div className="inline-flex items-center rounded-md border border-border bg-background">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-8"
                        disabled={quantity <= minQty || isOutOfStock || isAdding}
                        aria-label="Decrease quantity"
                        onClick={() =>
                          setQuantityOverride(Math.max(minQty, quantity - 1))
                        }
                      >
                        <Minus className="size-3.5" />
                      </Button>
                      <span className="min-w-9 text-center font-mono text-sm font-semibold">
                        {quantity}
                      </span>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-8"
                        disabled={quantity >= maxQty || isOutOfStock || isAdding}
                        aria-label="Increase quantity"
                        onClick={() =>
                          setQuantityOverride(Math.min(maxQty, quantity + 1))
                        }
                      >
                        <Plus className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="cta"
                    className="w-full"
                    disabled={isOutOfStock || isAdmin || isAdding}
                    onClick={() => onAddToCart(product.id, quantity)}
                  >
                    {isAdding ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <ShoppingCart className="size-4" />
                    )}
                    {isOutOfStock
                      ? "Out of Stock"
                      : isAdmin
                        ? "Customer Account Required"
                        : "Add to Cart"}
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
