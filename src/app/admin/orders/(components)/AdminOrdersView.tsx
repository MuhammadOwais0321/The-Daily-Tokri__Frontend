"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, Store, Truck, XCircle } from "lucide-react";
import { AdminCancelOrderDialog } from "@/components/admin/AdminCancelOrderDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { InputField } from "@/components/shared/InputField";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { SearchInput } from "@/components/shared/SearchInput";
import { SelectField } from "@/components/shared/SelectField";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { adminRoutes } from "@/lib/routes/routes";
import { useGetAdminOrders } from "@/services/orders/queries";
import {
  ADMIN_CANCELLABLE_STATUSES,
  DELIVERY_TYPE_FILTER_OPTIONS,
  ORDER_STATUS_FILTER_OPTIONS,
  PAYMENT_STATUS_FILTER_OPTIONS,
  type DeliveryType,
  type IOrderResponse,
  type OrderStatus,
  type PaymentStatus,
} from "@/services/orders/types";

const PAGE_LIMIT = 15;

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function AdminOrdersView() {
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [paymentStatusFilter, setPaymentStatusFilter] = React.useState("ALL");
  const [deliveryTypeFilter, setDeliveryTypeFilter] = React.useState("ALL");
  const [dateFrom, setDateFrom] = React.useState("");
  const [dateTo, setDateTo] = React.useState("");
  const [orderToCancel, setOrderToCancel] =
    React.useState<IOrderResponse | null>(null);

  const hasFilters =
    Boolean(search.trim()) ||
    statusFilter !== "ALL" ||
    paymentStatusFilter !== "ALL" ||
    deliveryTypeFilter !== "ALL" ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminOrders({
      page,
      limit: PAGE_LIMIT,
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(statusFilter !== "ALL" ? { status: statusFilter as OrderStatus } : {}),
      ...(paymentStatusFilter !== "ALL"
        ? { paymentStatus: paymentStatusFilter as PaymentStatus }
        : {}),
      ...(deliveryTypeFilter !== "ALL"
        ? { deliveryType: deliveryTypeFilter as DeliveryType }
        : {}),
      ...(dateFrom ? { dateFrom } : {}),
      ...(dateTo ? { dateTo } : {}),
    });

  const orders = data?.data ?? [];
  const meta = data?.meta;

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPaymentStatusFilter("ALL");
    setDeliveryTypeFilter("ALL");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  return (
    <main className="space-y-6">
      <PageHeader
        title="Orders"
        description="Review customer orders, track payments, advance fulfillment status, or process cancellations."
      />

      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="sm:col-span-2">
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">
              Search Order / Customer
            </p>
            <SearchInput
              value={search}
              onSearchChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Order #, customer name or email..."
            />
          </div>

          <SelectField
            id="admin-orders-status-filter"
            label="Order Status"
            value={statusFilter}
            onValueChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            options={ORDER_STATUS_FILTER_OPTIONS}
          />

          <SelectField
            id="admin-orders-payment-filter"
            label="Payment Status"
            value={paymentStatusFilter}
            onValueChange={(val) => {
              setPaymentStatusFilter(val);
              setPage(1);
            }}
            options={PAYMENT_STATUS_FILTER_OPTIONS}
          />

          <SelectField
            id="admin-orders-delivery-filter"
            label="Fulfillment"
            value={deliveryTypeFilter}
            onValueChange={(val) => {
              setDeliveryTypeFilter(val);
              setPage(1);
            }}
            options={DELIVERY_TYPE_FILTER_OPTIONS}
          />

          <div className="flex items-end">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={!hasFilters}
              onClick={resetFilters}
            >
              Reset Filters
            </Button>
          </div>

          <div className="sm:col-span-1 lg:col-span-3">
            <InputField
              id="admin-orders-date-from"
              type="date"
              label="From Date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="sm:col-span-1 lg:col-span-3">
            <InputField
              id="admin-orders-date-to"
              type="date"
              label="To Date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <TableSkeleton rows={6} columns={7} />
      ) : isError ? (
        <ErrorState
          title="Could not load store orders"
          message={error.message}
          onRetry={() => refetch()}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No matching orders"
          message={
            hasFilters
              ? "No orders match the current filters. Try adjusting or clearing filters."
              : "Customer orders will appear here once placed."
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={resetFilters}>
                Clear Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {isFetching ? (
            <p className="text-xs text-muted-foreground">Refreshing orders...</p>
          ) : null}

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Order Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  const canCancel = ADMIN_CANCELLABLE_STATUSES.includes(
                    order.status,
                  );

                  return (
                    <TableRow key={order.id}>
                      <TableCell>
                        <Link
                          href={adminRoutes.orderDetail(order.id)}
                          className="font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          #{order.orderNumber}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-medium text-foreground">
                          {order.user?.name ?? "Customer"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order.user?.email ?? order.userId}
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="gap-1">
                          {order.deliveryType === "DELIVERY" ? (
                            <Truck className="size-3" />
                          ) : (
                            <Store className="size-3" />
                          )}
                          {order.deliveryType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={order.status} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={order.paymentStatus} />
                      </TableCell>
                      <TableCell className="text-right font-semibold text-foreground">
                        £{order.total}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={adminRoutes.orderDetail(order.id)}>
                              <Eye className="size-3.5" />
                              Manage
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
                              <XCircle className="size-3.5" />
                              Cancel
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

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

      <AdminCancelOrderDialog
        open={Boolean(orderToCancel)}
        onOpenChange={(open) => {
          if (!open) setOrderToCancel(null);
        }}
        order={orderToCancel}
      />
    </main>
  );
}
