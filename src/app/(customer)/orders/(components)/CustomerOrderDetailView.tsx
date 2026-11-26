"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  LoaderCircle,
  MapPin,
  MessageSquare,
  Package,
  Pencil,
  Store,
  Trash2,
  Truck,
  XCircle,
} from "lucide-react";
import { CancelOrderDialog } from "@/components/customer/CancelOrderDialog";
import { MockPaymentPanel } from "@/components/customer/MockPaymentPanel";
import {
  ReviewFormDialog,
  type ReviewTargetItem,
} from "@/components/customer/ReviewFormDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { StarRating } from "@/components/shared/StarRating";
import { StatusBadge } from "@/components/shared/StatusBadge";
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
import { useGetCustomerOrderDetail } from "@/services/orders/queries";
import {
  CUSTOMER_CANCELLABLE_STATUSES,
  type IOrderResponse,
} from "@/services/orders/types";
import { useInitiatePayment } from "@/services/payments/mutations";
import type { IInitiatePaymentResponse } from "@/services/payments/types";
import { useDeleteMyReview } from "@/services/reviews/mutations";
import { useGetMyReviews } from "@/services/reviews/queries";
import type { IReview } from "@/services/reviews/types";

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function OrderDetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-14 w-72" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Skeleton className="h-44 w-full rounded-lg" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
        <Skeleton className="h-80 w-full rounded-lg" />
      </div>
    </div>
  );
}

function OrderTimeline({ order }: { order: IOrderResponse }) {
  if (order.status === "CANCELLED" || order.status === "REFUND_PENDING") {
    return (
      <div className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
        <div className="flex items-center gap-2 font-semibold text-destructive">
          <XCircle className="size-4" />
          <span>
            {order.status === "REFUND_PENDING"
              ? "Order Cancelled — Refund Pending"
              : "Order Cancelled"}
          </span>
        </div>
        {order.cancelledAt ? (
          <p className="text-xs text-muted-foreground">
            Cancelled on {formatDateTime(order.cancelledAt)}
          </p>
        ) : null}
        {order.cancellationReason ? (
          <p className="text-xs text-foreground">
            Reason: <span className="font-medium">{order.cancellationReason}</span>
          </p>
        ) : null}
        {order.cancellationNote ? (
          <p className="text-xs text-muted-foreground">
            Note: {order.cancellationNote}
          </p>
        ) : null}
      </div>
    );
  }

  const steps = [
    { label: "Order Placed", timestamp: order.createdAt, done: true },
    {
      label: "Payment Confirmed",
      timestamp: order.confirmedAt,
      done: Boolean(order.confirmedAt),
    },
    {
      label: "Processing",
      timestamp: order.processedAt,
      done: Boolean(order.processedAt),
    },
    {
      label:
        order.deliveryType === "PICKUP"
          ? "Ready for Pickup"
          : "Ready for Delivery",
      timestamp: order.readyAt,
      done: Boolean(order.readyAt),
    },
    {
      label: "Delivered",
      timestamp: order.deliveredAt,
      done: Boolean(order.deliveredAt),
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-5">
      {steps.map((step) => (
        <div
          key={step.label}
          className={
            step.done
              ? "rounded-md border border-primary/30 bg-primary/5 p-3"
              : "rounded-md border border-border bg-muted/30 p-3 opacity-60"
          }
        >
          <p className="text-xs font-semibold text-foreground">{step.label}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {step.timestamp ? formatDateTime(step.timestamp) : "Pending"}
          </p>
        </div>
      ))}
    </div>
  );
}

export function CustomerOrderDetailView({ orderId }: { orderId: string }) {
  const searchParams = useSearchParams();
  const paymentSuccessBanner = searchParams.get("payment") === "success";
  const autoOpenPay = searchParams.get("pay") === "1";

  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetCustomerOrderDetail(orderId);

  const initiatePaymentMutation = useInitiatePayment();
  const deleteReviewMutation = useDeleteMyReview();
  const [initiatedPayment, setInitiatedPayment] =
    React.useState<IInitiatePaymentResponse | null>(null);
  const [cancelOpen, setCancelOpen] = React.useState(false);
  const [reviewTarget, setReviewTarget] =
    React.useState<ReviewTargetItem | null>(null);
  const [deletingReview, setDeletingReview] = React.useState<IReview | null>(
    null,
  );

  const isDelivered = order?.status === "DELIVERED";
  const { data: myReviewsData } = useGetMyReviews(
    { page: 1, limit: 100 },
    isDelivered,
  );

  const reviewByOrderItemId = React.useMemo(() => {
    const map = new Map<string, IReview>();
    for (const rev of myReviewsData?.data ?? []) {
      map.set(rev.orderItemId, rev);
    }
    return map;
  }, [myReviewsData?.data]);

  const canPay = Boolean(
    order && order.status === "PENDING" && order.paymentStatus !== "PAID",
  );
  const canCancel = Boolean(
    order && CUSTOMER_CANCELLABLE_STATUSES.includes(order.status),
  );

  const handleStartPayment = React.useCallback(async () => {
    if (!order) return;
    const payment = await initiatePaymentMutation.mutateAsync({
      orderId: order.id,
    });
    setInitiatedPayment(payment);
  }, [initiatePaymentMutation, order]);

  const didAutoInitiateRef = React.useRef(false);
  React.useEffect(() => {
    if (
      autoOpenPay &&
      canPay &&
      !initiatedPayment &&
      !didAutoInitiateRef.current
    ) {
      didAutoInitiateRef.current = true;
      handleStartPayment().catch(() => {
        // Error toast handled by mutation hook
      });
    }
  }, [autoOpenPay, canPay, handleStartPayment, initiatedPayment]);

  return (
    <main className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href={customerRoutes.orders}>
            <ArrowLeft className="size-4" />
            Back to My Orders
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <OrderDetailSkeleton />
      ) : isError || !order ? (
        <ErrorState
          title="Could not load order"
          message={error?.message ?? "Order not found."}
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <PageHeader
            title={`Order #${order.orderNumber}`}
            description={`Placed on ${formatDateTime(order.createdAt)}`}
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={order.status} />
                <StatusBadge status={order.paymentStatus} />
                {canCancel ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setCancelOpen(true)}
                  >
                    <XCircle className="size-4" />
                    Cancel Order
                  </Button>
                ) : null}
              </div>
            }
          />

          {paymentSuccessBanner && order.paymentStatus === "PAID" ? (
            <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-status-success p-4 text-sm text-status-success-foreground">
              <CheckCircle2 className="size-5 shrink-0" />
              <div>
                <p className="font-semibold">Payment Received!</p>
                <p className="text-xs">
                  Thank you for your order. Your groceries are now confirmed for
                  fulfillment.
                </p>
              </div>
            </div>
          ) : null}

          {canPay ? (
            initiatedPayment ? (
              <MockPaymentPanel
                payment={initiatedPayment}
                paymentExpiresAt={order.paymentExpiresAt}
                onPaymentSucceeded={() => {
                  setInitiatedPayment(null);
                  refetch();
                }}
                onCancelOrderClick={() => setCancelOpen(true)}
              />
            ) : (
              <Card className="border-primary/30">
                <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle className="text-base">
                      Payment Required
                    </CardTitle>
                    <CardDescription>
                      Complete payment for this order before{" "}
                      {formatDateTime(order.paymentExpiresAt)} to keep your stock
                      reserved.
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="cta"
                    disabled={initiatePaymentMutation.isPending}
                    onClick={handleStartPayment}
                  >
                    {initiatePaymentMutation.isPending ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <CreditCard className="size-4" />
                    )}
                    Complete Payment (£{order.total})
                  </Button>
                </CardHeader>
              </Card>
            )
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Order Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTimeline order={order} />
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">
                  Items ({order.items.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="divide-y divide-border">
                {order.items.map((item) => {
                  const existingReview = reviewByOrderItemId.get(item.id);
                  const productName = item.product?.name ?? "Product";

                  return (
                    <div key={item.id} className="space-y-2.5 py-3 first:pt-0 last:pb-0">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                          <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
                            {item.product?.imageUrl ? (
                              <Image
                                src={item.product.imageUrl}
                                alt={productName}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            ) : (
                              <Package className="size-5 text-muted-foreground" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">
                              {productName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {item.product?.sku ? `SKU: ${item.product.sku} · ` : ""}
                              £{item.price} × {item.quantity}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                          <p className="text-sm font-semibold text-foreground sm:text-right">
                            £{item.subtotal}
                          </p>
                          {isDelivered && !existingReview ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setReviewTarget({
                                  orderItemId: item.id,
                                  productName,
                                })
                              }
                            >
                              <MessageSquare className="size-3.5" />
                              Write Review
                            </Button>
                          ) : null}
                        </div>
                      </div>

                      {isDelivered && existingReview ? (
                        <div className="rounded-md border border-border bg-muted/30 p-3 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <StarRating value={existingReview.rating} />
                              <StatusBadge status={existingReview.status} />
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  setReviewTarget({
                                    orderItemId: item.id,
                                    productName,
                                    existingReview,
                                  })
                                }
                              >
                                <Pencil className="size-3" />
                                Edit
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => setDeletingReview(existingReview)}
                              >
                                <Trash2 className="size-3" />
                                Delete
                              </Button>
                            </div>
                          </div>
                          {existingReview.comment ? (
                            <p className="mt-1.5 text-foreground">
                              {existingReview.comment}
                            </p>
                          ) : null}
                          {existingReview.adminReply ? (
                            <p className="mt-1.5 text-muted-foreground">
                              <strong>Store Reply:</strong>{" "}
                              {existingReview.adminReply}
                            </p>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Fulfillment Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="gap-1">
                      {order.deliveryType === "DELIVERY" ? (
                        <Truck className="size-3.5" />
                      ) : (
                        <Store className="size-3.5" />
                      )}
                      {order.deliveryType === "DELIVERY"
                        ? "Home Delivery"
                        : "Store Pickup"}
                    </Badge>
                  </div>

                  {order.deliveryType === "DELIVERY" && order.address ? (
                    <div className="flex items-start gap-2 text-xs text-muted-foreground">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                      <div>
                        <p className="font-medium text-foreground">
                          {order.address.addressLine}
                        </p>
                        <p>
                          {order.address.city}, {order.address.county},{" "}
                          {order.address.postcode}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {order.deliveryType === "PICKUP" && order.pickupScheduledAt ? (
                    <div className="flex items-start gap-2 text-xs text-muted-foreground">
                      <CalendarClock className="mt-0.5 size-4 shrink-0 text-primary" />
                      <div>
                        <p className="font-medium text-foreground">
                          Scheduled Pickup
                        </p>
                        <p>{formatDateTime(order.pickupScheduledAt)}</p>
                      </div>
                    </div>
                  ) : null}

                  {order.customerNotes ? (
                    <div className="rounded-md bg-muted/50 p-3 text-xs">
                      <p className="font-medium text-foreground">Notes</p>
                      <p className="mt-0.5 text-muted-foreground">
                        {order.customerNotes}
                      </p>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Payment Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="font-medium text-foreground">
                      £{order.subtotal}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span className="font-medium text-foreground">
                      {Number(order.shippingCost) === 0
                        ? "Free"
                        : `£${order.shippingCost}`}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
                    <span>Total</span>
                    <span>£{order.total}</span>
                  </div>

                  {order.payments && order.payments.length > 0 ? (
                    <div className="space-y-2 border-t border-border pt-3">
                      <p className="text-xs font-semibold text-muted-foreground">
                        Payment Attempts
                      </p>
                      {order.payments.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-2 rounded-md border border-border p-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-mono text-foreground">
                              {p.gatewayRef}
                            </p>
                            <p className="text-muted-foreground">
                              £{p.amount}
                              {p.paidAt
                                ? ` · Paid ${formatDateTime(p.paidAt)}`
                                : p.refundedAt
                                  ? ` · Refunded ${formatDateTime(p.refundedAt)}`
                                  : ""}
                            </p>
                          </div>
                          <StatusBadge status={p.status} />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          </div>

          <CancelOrderDialog
            open={cancelOpen}
            onOpenChange={setCancelOpen}
            order={order}
          />

          <ReviewFormDialog
            open={Boolean(reviewTarget)}
            onOpenChange={(open) => {
              if (!open) setReviewTarget(null);
            }}
            target={reviewTarget}
          />

          <ConfirmDialog
            open={Boolean(deletingReview)}
            onOpenChange={(open) => {
              if (!open) setDeletingReview(null);
            }}
            onConfirm={() => {
              if (!deletingReview) return;
              deleteReviewMutation.mutate(deletingReview.id, {
                onSuccess: () => setDeletingReview(null),
              });
            }}
            title="Delete Your Review?"
            description="This permanently removes your review and any attached photos."
            confirmLabel="Delete Review"
            destructive
            isPending={deleteReviewMutation.isPending}
          />
        </>
      )}
    </main>
  );
}
