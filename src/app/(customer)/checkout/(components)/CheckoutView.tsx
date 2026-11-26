"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  Lock,
  Package,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { CancelOrderDialog } from "@/components/customer/CancelOrderDialog";
import { MockPaymentPanel } from "@/components/customer/MockPaymentPanel";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { customerRoutes, publicRoutes } from "@/lib/routes/routes";
import { cn, scrollToFirstError } from "@/lib/utils";
import {
  checkoutSchema,
  type CheckoutFormData,
} from "@/modules/zod/order.model";
import { useGetAddresses } from "@/services/addresses/queries";
import { useGetCart } from "@/services/cart/queries";
import { useCreateOrder } from "@/services/orders/mutations";
import type { ICreateOrderPayload, IOrderResponse } from "@/services/orders/types";
import { useInitiatePayment } from "@/services/payments/mutations";
import type { IInitiatePaymentResponse } from "@/services/payments/types";
import { CheckoutAddressSection } from "./CheckoutAddressSection";

const FORM_ID = "checkout-form";

function CheckoutSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Skeleton className="h-40 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
      <Skeleton className="h-80 w-full rounded-lg" />
    </div>
  );
}

export function CheckoutView() {
  const router = useRouter();
  const {
    data: cart,
    isLoading: cartLoading,
    isError: cartIsError,
    error: cartError,
    refetch: refetchCart,
  } = useGetCart(true);

  const { data: addresses = [], isLoading: addressesLoading } =
    useGetAddresses(true);

  const createOrderMutation = useCreateOrder();
  const initiatePaymentMutation = useInitiatePayment();

  const [createdOrder, setCreatedOrder] = React.useState<IOrderResponse | null>(
    null,
  );
  const [initiatedPayment, setInitiatedPayment] =
    React.useState<IInitiatePaymentResponse | null>(null);
  const [cancelDialogOpen, setCancelDialogOpen] = React.useState(false);

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema) as never,
    mode: "onChange",
    defaultValues: {
      deliveryType: "DELIVERY",
      addressMode: "saved",
      addressId: "",
      shippingAddress: {
        addressLine: "",
        city: "",
        county: "",
        postcode: "",
      },
      pickupScheduledAt: "",
      customerNotes: "",
    },
  });

  const deliveryType = useWatch({ control, name: "deliveryType" });
  const addressMode = useWatch({ control, name: "addressMode" });
  const selectedAddressId = useWatch({ control, name: "addressId" });

  const didInitAddressRef = React.useRef(false);
  React.useEffect(() => {
    if (addressesLoading || didInitAddressRef.current) return;
    didInitAddressRef.current = true;
    if (addresses.length > 0) {
      const defaultAddr =
        addresses.find((addr) => addr.isDefault) ?? addresses[0];
      setValue("addressMode", "saved");
      setValue("addressId", defaultAddr.id);
    } else {
      setValue("addressMode", "inline");
    }
  }, [addresses, addressesLoading, setValue]);

  const items = cart?.items ?? [];
  const hasBlockingIssue = items.some(
    (item) => !item.isAvailable || item.quantity > item.maxAllowedQuantity,
  );
  const isBusy =
    isSubmitting ||
    createOrderMutation.isPending ||
    initiatePaymentMutation.isPending;

  const handleOrderAndInitiate = async (data: CheckoutFormData) => {
    const payload: ICreateOrderPayload =
      data.deliveryType === "DELIVERY"
        ? {
            deliveryType: "DELIVERY",
            ...(data.addressMode === "saved"
              ? { addressId: data.addressId }
              : {
                  shippingAddress: {
                    addressLine: data.shippingAddress!.addressLine.trim(),
                    city: data.shippingAddress!.city.trim(),
                    county: data.shippingAddress!.county.trim(),
                    postcode: data.shippingAddress!.postcode.trim(),
                  },
                }),
            ...(data.customerNotes?.trim()
              ? { customerNotes: data.customerNotes.trim() }
              : {}),
          }
        : {
            deliveryType: "PICKUP",
            pickupScheduledAt: new Date(data.pickupScheduledAt!).toISOString(),
            ...(data.customerNotes?.trim()
              ? { customerNotes: data.customerNotes.trim() }
              : {}),
          };

    const order = await createOrderMutation.mutateAsync(payload);
    setCreatedOrder(order);

    try {
      const payment = await initiatePaymentMutation.mutateAsync({
        orderId: order.id,
      });
      setInitiatedPayment(payment);
    } catch {
      // Recovery UI lets user retry payment initiation for the created order
    }
  };

  const handleRetryInitiate = async () => {
    if (!createdOrder) return;
    const payment = await initiatePaymentMutation.mutateAsync({
      orderId: createdOrder.id,
    });
    setInitiatedPayment(payment);
  };

  // Step 2: Order placed -> Payment step
  if (createdOrder) {
    return (
      <main className="space-y-6">
        <PageHeader
          title={`Complete Payment — #${createdOrder.orderNumber}`}
          description="Your order has been created and stock is temporarily reserved."
          actions={
            <Button variant="outline" asChild>
              <Link href={customerRoutes.orderDetail(createdOrder.id)}>
                View Order Details
              </Link>
            </Button>
          }
        />

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {initiatedPayment ? (
              <MockPaymentPanel
                payment={initiatedPayment}
                paymentExpiresAt={createdOrder.paymentExpiresAt}
                onPaymentSucceeded={(orderId) =>
                  router.push(`${customerRoutes.orderDetail(orderId)}?payment=success`)
                }
                onCancelOrderClick={() => setCancelDialogOpen(true)}
              />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Payment Initialization Pending
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    Order <strong>#{createdOrder.orderNumber}</strong> was placed,
                    but payment setup did not complete. Retry initiating payment
                    below or open the order page.
                  </p>
                </CardContent>
                <CardFooter className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="cta"
                    disabled={initiatePaymentMutation.isPending}
                    onClick={handleRetryInitiate}
                  >
                    {initiatePaymentMutation.isPending ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <RefreshCw className="size-4" />
                    )}
                    Retry Payment Initiation
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCancelDialogOpen(true)}
                  >
                    Cancel Order
                  </Button>
                </CardFooter>
              </Card>
            )}
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">Order Summary</CardTitle>
                <StatusBadge status={createdOrder.status} />
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="space-y-2">
                {createdOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="truncate text-muted-foreground">
                      {item.product?.name ?? "Item"} × {item.quantity}
                    </span>
                    <span className="shrink-0 font-medium text-foreground">
                      £{item.subtotal}
                    </span>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5 border-t border-border pt-3">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>£{createdOrder.subtotal}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>
                    {Number(createdOrder.shippingCost) === 0
                      ? "Free"
                      : `£${createdOrder.shippingCost}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
                  <span>Total</span>
                  <span>£{createdOrder.total}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <CancelOrderDialog
          open={cancelDialogOpen}
          onOpenChange={setCancelDialogOpen}
          order={createdOrder}
          onCancelled={(updated) => {
            router.push(customerRoutes.orderDetail(updated.id));
          }}
        />
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <PageHeader
        title="Checkout"
        description="Choose delivery or store pickup, then complete your payment."
        actions={
          <Button variant="outline" asChild>
            <Link href={customerRoutes.cart}>
              <ArrowLeft className="size-4" />
              Back to Cart
            </Link>
          </Button>
        }
      />

      {cartLoading ? (
        <CheckoutSkeleton />
      ) : cartIsError ? (
        <ErrorState
          title="Could not load checkout"
          message={cartError.message}
          onRetry={() => refetchCart()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          message="Add fresh groceries to your cart before proceeding to checkout."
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
        <form
          id={FORM_ID}
          onSubmit={handleSubmit(handleOrderAndInitiate, () =>
            scrollToFirstError(FORM_ID),
          )}
          className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3"
        >
          <div className="space-y-6 lg:col-span-2">
            {hasBlockingIssue ? (
              <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                <AlertTriangle className="mt-0.5 size-5 shrink-0" />
                <div className="space-y-1">
                  <p className="font-semibold">
                    Some items in your cart need attention
                  </p>
                  <p className="text-xs">
                    One or more products are unavailable or exceed current stock.
                    Please update your cart before placing the order.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="mt-2"
                  >
                    <Link href={customerRoutes.cart}>Review Cart</Link>
                  </Button>
                </div>
              </div>
            ) : null}

            <CheckoutAddressSection
              deliveryType={deliveryType}
              addressMode={addressMode}
              selectedAddressId={selectedAddressId}
              addresses={addresses}
              addressesLoading={addressesLoading}
              register={register}
              setValue={setValue}
              errors={errors}
              disabled={isBusy}
            />

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  3. Order Notes (Optional)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5">
                <Label htmlFor="customer-notes">
                  Delivery or Pickup Instructions
                </Label>
                <textarea
                  id="customer-notes"
                  rows={3}
                  maxLength={500}
                  disabled={isBusy}
                  placeholder="Gate code, safe place, or packing preferences..."
                  aria-invalid={Boolean(errors.customerNotes)}
                  className={cn(
                    "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
                  )}
                  {...register("customerNotes")}
                />
                {errors.customerNotes ? (
                  <p className="text-xs font-medium text-destructive">
                    {errors.customerNotes.message}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </div>

          <Card className="lg:sticky lg:top-20">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                        <Package className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Qty {item.quantity} × £{item.unitPrice}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-medium text-foreground">
                      £{item.subtotal}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-border pt-3">
                <div className="flex justify-between text-muted-foreground">
                  <span>
                    Subtotal ({cart?.totalQuantity ?? 0} units)
                  </span>
                  <span className="font-medium text-foreground">
                    £{cart?.subtotal}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className="font-medium text-foreground">
                    {Number(cart?.shippingCost ?? 0) === 0
                      ? "Free"
                      : `£${cart?.shippingCost}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-foreground">
                  <span>Grand Total</span>
                  <span>£{cart?.grandTotal}</span>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-2">
              <Button
                type="submit"
                variant="cta"
                className="w-full"
                disabled={isBusy || hasBlockingIssue}
              >
                {isBusy ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  <>
                    Place Order & Pay
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="size-3.5" />
                Prices verified server-side on order placement
              </p>
            </CardFooter>
          </Card>
        </form>
      )}
    </main>
  );
}
