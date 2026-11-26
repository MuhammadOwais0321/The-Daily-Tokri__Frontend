"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  LoaderCircle,
  Mail,
  MapPin,
  Package,
  Phone,
  Store,
  Truck,
  User as UserIcon,
  XCircle,
} from "lucide-react";
import { AdminCancelOrderDialog } from "@/components/admin/AdminCancelOrderDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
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
import { adminRoutes } from "@/lib/routes/routes";
import { useUpdateAdminOrderStatus } from "@/services/orders/mutations";
import { useGetAdminOrderDetail } from "@/services/orders/queries";
import {
  ADMIN_ALLOWED_TRANSITIONS,
  ADMIN_CANCELLABLE_STATUSES,
  type IOrderResponse,
  type OrderStatus,
} from "@/services/orders/types";

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getAllowedNextStatuses(
  order: Pick<IOrderResponse, "status" | "deliveryType">,
): OrderStatus[] {
  const candidates = ADMIN_ALLOWED_TRANSITIONS[order.status] ?? [];
  return candidates.filter((next) => {
    if (next === "READY_FOR_PICKUP") return order.deliveryType === "PICKUP";
    if (next === "READY_FOR_DELIVERY") return order.deliveryType === "DELIVERY";
    return true;
  });
}

function formatStatusActionLabel(status: OrderStatus): string {
  switch (status) {
    case "PROCESSING":
      return "Start Processing";
    case "READY_FOR_PICKUP":
      return "Mark Ready for Pickup";
    case "READY_FOR_DELIVERY":
      return "Mark Ready for Delivery";
    case "DELIVERED":
      return "Mark as Delivered";
    default:
      return status.replace(/_/g, " ");
  }
}

function AdminOrderDetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-14 w-72" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Skeleton className="h-36 w-full rounded-lg" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
        <Skeleton className="h-80 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function AdminOrderDetailView({ orderId }: { orderId: string }) {
  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetAdminOrderDetail(orderId);

  const updateStatusMutation = useUpdateAdminOrderStatus();
  const [cancelOpen, setCancelOpen] = React.useState(false);

  const allowedNext = order ? getAllowedNextStatuses(order) : [];
  const canCancel = Boolean(
    order && ADMIN_CANCELLABLE_STATUSES.includes(order.status),
  );

  const handleAdvanceStatus = (nextStatus: OrderStatus) => {
    if (!order) return;
    updateStatusMutation.mutate({
      id: order.id,
      payload: { status: nextStatus },
    });
  };

  return (
    <main className="space-y-6">
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={adminRoutes.orders}>
            <ArrowLeft className="size-4" />
            Back to Orders
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <AdminOrderDetailSkeleton />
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
                    disabled={updateStatusMutation.isPending}
                    onClick={() => setCancelOpen(true)}
                  >
                    <XCircle className="size-4" />
                    Cancel Order
                  </Button>
                ) : null}
              </div>
            }
          />

          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">
                  Fulfillment Workflow
                </CardTitle>
                <CardDescription>
                  {order.status === "PENDING"
                    ? "Waiting for customer payment confirmation before processing can begin."
                    : allowedNext.length > 0
                      ? "Advance this order to the next fulfillment stage."
                      : "This order has reached a terminal or system-managed state."}
                </CardDescription>
              </div>
              {allowedNext.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {allowedNext.map((nextStatus) => (
                    <Button
                      key={nextStatus}
                      type="button"
                      variant="cta"
                      disabled={updateStatusMutation.isPending}
                      onClick={() => handleAdvanceStatus(nextStatus)}
                    >
                      {updateStatusMutation.isPending &&
                      updateStatusMutation.variables?.payload.status ===
                        nextStatus ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="size-4" />
                      )}
                      {formatStatusActionLabel(nextStatus)}
                    </Button>
                  ))}
                </div>
              ) : null}
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-5">
                {[
                  { label: "Placed", time: order.createdAt },
                  { label: "Confirmed", time: order.confirmedAt },
                  { label: "Processing", time: order.processedAt },
                  {
                    label:
                      order.deliveryType === "PICKUP"
                        ? "Ready for Pickup"
                        : "Ready for Delivery",
                    time: order.readyAt,
                  },
                  { label: "Delivered", time: order.deliveredAt },
                ].map((step) => (
                  <div
                    key={step.label}
                    className={
                      step.time
                        ? "rounded-md border border-primary/30 bg-primary/5 p-3"
                        : "rounded-md border border-border bg-muted/30 p-3 opacity-60"
                    }
                  >
                    <p className="text-xs font-semibold text-foreground">
                      {step.label}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDateTime(step.time)}
                    </p>
                  </div>
                ))}
              </div>

              {order.status === "CANCELLED" ||
              order.status === "REFUND_PENDING" ? (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
                  <p className="font-semibold">
                    {order.status === "REFUND_PENDING"
                      ? "Cancelled — Refund Pending"
                      : "Order Cancelled"}
                    {order.cancelledAt
                      ? ` on ${formatDateTime(order.cancelledAt)}`
                      : ""}
                  </p>
                  {order.cancellationReason ? (
                    <p className="mt-1">Reason: {order.cancellationReason}</p>
                  ) : null}
                  {order.cancellationNote ? (
                    <p className="mt-0.5">Note: {order.cancellationNote}</p>
                  ) : null}
                </div>
              ) : null}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">
                  Order Items ({order.items.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="divide-y divide-border">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
                        {item.product?.imageUrl ? (
                          <Image
                            src={item.product.imageUrl}
                            alt={item.product.name}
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
                          {item.product?.name ?? "Product"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.product?.sku ? `SKU: ${item.product.sku} · ` : ""}
                          £{item.price} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-foreground sm:text-right">
                      £{item.subtotal}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="space-y-6">
              {order.user ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Customer</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <UserIcon className="size-4 text-muted-foreground" />
                      <span>{order.user.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="size-3.5" />
                      <span>{order.user.email}</span>
                    </div>
                    {order.user.phone ? (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="size-3.5" />
                        <span>{order.user.phone}</span>
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Delivery / Pickup Info
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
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
                      <p className="font-medium text-foreground">
                        Customer Notes
                      </p>
                      <p className="mt-0.5 text-muted-foreground">
                        {order.customerNotes}
                      </p>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Totals & Payments</CardTitle>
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
                        Payment Records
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

          <AdminCancelOrderDialog
            open={cancelOpen}
            onOpenChange={setCancelOpen}
            order={order}
          />
        </>
      )}
    </main>
  );
}
