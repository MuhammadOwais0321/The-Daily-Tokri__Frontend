"use client";

import * as React from "react";
import Link from "next/link";
import {
  CreditCard,
  Eye,
  Package,
  ShoppingBag,
  Store,
  Truck,
  XCircle,
} from "lucide-react";
import { CancelOrderDialog } from "@/components/customer/CancelOrderDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { SearchInput } from "@/components/shared/SearchInput";
import { SelectField } from "@/components/shared/SelectField";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { customerRoutes, publicRoutes } from "@/lib/routes/routes";
import { useGetCustomerOrders } from "@/services/orders/queries";
import {
  CUSTOMER_CANCELLABLE_STATUSES,
  ORDER_STATUS_FILTER_OPTIONS,
  type IOrderResponse,
  type OrderStatus,
} from "@/services/orders/types";

const PAGE_LIMIT = 10;

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateString));
}

export function CustomerOrdersView() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [orderToCancel, setOrderToCancel] =
    React.useState<IOrderResponse | null>(null);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetCustomerOrders({
      page,
      limit: PAGE_LIMIT,
      ...(statusFilter !== "ALL" ? { status: statusFilter as OrderStatus } : {}),
      ...(search.trim() ? { search: search.trim() } : {}),
    });

  const orders = data?.data ?? [];
  const meta = data?.meta;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  return (
    <main className="space-y-6">
      <PageHeader
        title="My Orders"
        description="Track order status, complete pending payments, or manage cancellations."
        actions={
          <Button variant="cta" asChild>
            <Link href={publicRoutes.shop}>
              <ShoppingBag className="size-4" />
              Browse Shop
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <SearchInput
              value={search}
              onSearchChange={handleSearchChange}
              placeholder="Search by order number (e.g. ORD-2026)..."
            />
          </div>
          <div className="w-full sm:w-56">
            <SelectField
              id="customer-order-status-filter"
              label="Filter by Status"
              value={statusFilter}
              onValueChange={handleStatusChange}
              options={ORDER_STATUS_FILTER_OPTIONS}
            />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : isError ? (
        <ErrorState
          title="Could not load your orders"
          message={error.message}
          onRetry={() => refetch()}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders found"
          message={
            search || statusFilter !== "ALL"
              ? "Try clearing your search or status filter to see more orders."
              : "You have not placed any orders yet. Start shopping to place your first order."
          }
          action={
            search || statusFilter !== "ALL" ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setPage(1);
                }}
              >
                Reset Filters
              </Button>
            ) : (
              <Button variant="cta" asChild>
                <Link href={publicRoutes.shop}>
                  <ShoppingBag className="size-4" />
                  Start Shopping
                </Link>
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {isFetching ? (
            <p className="text-xs text-muted-foreground">Refreshing orders...</p>
          ) : null}

          <div className="space-y-3">
            {orders.map((order) => {
              const canPay =
                order.status === "PENDING" && order.paymentStatus !== "PAID";
              const canCancel = CUSTOMER_CANCELLABLE_STATUSES.includes(
                order.status,
              );
              const totalUnits = order.items.reduce(
                (sum, item) => sum + item.quantity,
                0,
              );

              return (
                <Card key={order.id} className="overflow-hidden">
                  <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={customerRoutes.orderDetail(order.id)}
                          className="text-base font-bold text-foreground hover:text-primary hover:underline"
                        >
                          #{order.orderNumber}
                        </Link>
                        <StatusBadge status={order.status} />
                        <StatusBadge status={order.paymentStatus} />
                        <Badge variant="outline" className="gap-1">
                          {order.deliveryType === "DELIVERY" ? (
                            <Truck className="size-3" />
                          ) : (
                            <Store className="size-3" />
                          )}
                          {order.deliveryType === "DELIVERY"
                            ? "Delivery"
                            : "Pickup"}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span>Placed {formatDate(order.createdAt)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Package className="size-3.5" />
                          {order.items.length} item
                          {order.items.length === 1 ? "" : "s"} ({totalUnits}{" "}
                          units)
                        </span>
                      </div>

                      {order.items.length > 0 ? (
                        <p className="truncate text-xs text-muted-foreground">
                          {order.items
                            .slice(0, 3)
                            .map(
                              (item) =>
                                `${item.product?.name ?? "Product"} × ${item.quantity}`,
                            )
                            .join(", ")}
                          {order.items.length > 3
                            ? ` +${order.items.length - 3} more`
                            : ""}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
                      <p className="text-lg font-bold text-foreground">
                        £{order.total}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {canPay ? (
                          <Button variant="cta" size="sm" asChild>
                            <Link
                              href={`${customerRoutes.orderDetail(order.id)}?pay=1`}
                            >
                              <CreditCard className="size-4" />
                              Pay Now
                            </Link>
                          </Button>
                        ) : null}

                        <Button variant="outline" size="sm" asChild>
                          <Link href={customerRoutes.orderDetail(order.id)}>
                            <Eye className="size-4" />
                            View Details
                          </Link>
                        </Button>

                        {canCancel ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setOrderToCancel(order)}
                          >
                            <XCircle className="size-4" />
                            Cancel
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {meta ? (
            <Pagination
              currentPage={meta.currentPage}
              totalPages={meta.pages}
              total={meta.total}
              limit={meta.limit}
              onPageChange={setPage}
              itemLabel="orders"
            />
          ) : null}
        </div>
      )}

      <CancelOrderDialog
        open={Boolean(orderToCancel)}
        onOpenChange={(open) => {
          if (!open) setOrderToCancel(null);
        }}
        order={orderToCancel}
      />
    </main>
  );
}
