"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Download,
  LoaderCircle,
  MessageSquare,
  Minus,
  PackageCheck,
  PoundSterling,
  ShoppingBag,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageHeader } from "@/components/shared/PageHeader";
import { SelectField } from "@/components/shared/SelectField";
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
import { toastError, toastSuccess } from "@/lib/toast";
import { dashboardService } from "@/services/dashboard";
import { useGetAdminDashboard } from "@/services/dashboard/queries";
import {
  DASHBOARD_PERIOD_OPTIONS,
  type ComparisonTrend,
  type DashboardPeriod,
} from "@/services/dashboard/types";
import type { OrderStatus } from "@/services/orders/types";

const ORDER_STATUS_ORDER: readonly OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_PICKUP",
  "READY_FOR_DELIVERY",
  "DELIVERED",
  "REFUND_PENDING",
  "CANCELLED",
];

function TrendBadge({
  trend,
  percentageChange,
}: {
  trend: ComparisonTrend;
  percentageChange: number;
}) {
  const variant =
    trend === "up" ? "success" : trend === "down" ? "destructive" : "secondary";
  const Icon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const sign = percentageChange > 0 ? "+" : "";

  return (
    <Badge variant={variant} className="gap-1">
      <Icon className="size-3" />
      {sign}
      {percentageChange}%
    </Badge>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <Skeleton key={idx} className="h-32 w-full rounded-lg" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function AdminDashboardView() {
  const [period, setPeriod] = React.useState<DashboardPeriod>("last_30");
  const [exporting, setExporting] = React.useState(false);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminDashboard(period);

  const handleExport = async () => {
    setExporting(true);
    try {
      await dashboardService.exportCsv(period);
      toastSuccess("CSV exported", "Dashboard report downloaded.");
    } catch (err) {
      toastError(
        "Export failed",
        err instanceof Error ? err.message : "Could not export dashboard CSV.",
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <main className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        description="Monitor store revenue, order pipeline, inventory health, and customer growth."
        actions={
          <div className="flex flex-wrap items-end gap-2">
            <div className="w-44">
              <SelectField
                id="dashboard-period-select"
                label="Reporting Period"
                value={period}
                onValueChange={(val) => setPeriod(val as DashboardPeriod)}
                options={DASHBOARD_PERIOD_OPTIONS}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={exporting || isLoading}
              onClick={handleExport}
            >
              {exporting ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Download className="size-4" />
              )}
              Export CSV
            </Button>
          </div>
        }
      />

      {isLoading ? (
        <DashboardSkeleton />
      ) : isError || !data ? (
        <ErrorState
          title="Could not load dashboard metrics"
          message={error?.message ?? "Unable to fetch dashboard snapshot."}
          onRetry={() => refetch()}
        />
      ) : (
        <div className="space-y-6">
          {isFetching ? (
            <p className="text-xs text-muted-foreground">
              Refreshing dashboard...
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>Revenue</CardDescription>
                  <PoundSterling className="size-4 text-primary" />
                </div>
                <CardTitle className="text-2xl">
                  £{data.kpis.revenue.current}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>Prev: £{data.kpis.revenue.previous}</span>
                <TrendBadge
                  trend={data.kpis.revenue.trend}
                  percentageChange={data.kpis.revenue.percentageChange}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>Total Orders</CardDescription>
                  <ShoppingCart className="size-4 text-primary" />
                </div>
                <CardTitle className="text-2xl">
                  {data.kpis.totalOrders.current}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>Prev: {data.kpis.totalOrders.previous}</span>
                <TrendBadge
                  trend={data.kpis.totalOrders.trend}
                  percentageChange={data.kpis.totalOrders.percentageChange}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>Paid Orders</CardDescription>
                  <PackageCheck className="size-4 text-primary" />
                </div>
                <CardTitle className="text-2xl">
                  {data.kpis.paidOrders.current}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>Prev: {data.kpis.paidOrders.previous}</span>
                <TrendBadge
                  trend={data.kpis.paidOrders.trend}
                  percentageChange={data.kpis.paidOrders.percentageChange}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>Avg Order Value</CardDescription>
                  <PoundSterling className="size-4 text-primary" />
                </div>
                <CardTitle className="text-2xl">
                  £{data.kpis.averageOrderValue.current}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>Prev: £{data.kpis.averageOrderValue.previous}</span>
                <TrendBadge
                  trend={data.kpis.averageOrderValue.trend}
                  percentageChange={data.kpis.averageOrderValue.percentageChange}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>New Customers</CardDescription>
                  <UserPlus className="size-4 text-primary" />
                </div>
                <CardTitle className="text-2xl">
                  {data.kpis.newCustomers.current}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>Prev: {data.kpis.newCustomers.previous}</span>
                <TrendBadge
                  trend={data.kpis.newCustomers.trend}
                  percentageChange={data.kpis.newCustomers.percentageChange}
                />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">Orders by Status</CardTitle>
                  <CardDescription>
                    Live distribution across all store orders
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href={adminRoutes.orders}>
                    Manage Orders
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {ORDER_STATUS_ORDER.map((status) => (
                  <div
                    key={status}
                    className="flex items-center justify-between rounded-md border border-border px-3 py-2.5"
                  >
                    <StatusBadge status={status} />
                    <span className="text-base font-bold text-foreground">
                      {data.ordersByStatus[status] ?? 0}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base">
                      Inventory Health
                    </CardTitle>
                    <CardDescription>
                      Current stock status breakdown
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={adminRoutes.inventory}>
                      <Boxes className="size-3.5" />
                      View Inventory
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className="grid grid-cols-3 gap-3">
                  <div className="rounded-md border border-border p-3 text-center">
                    <StatusBadge status="IN_STOCK" />
                    <p className="mt-2 text-2xl font-bold text-foreground">
                      {data.inventorySummary.inStock}
                    </p>
                  </div>
                  <div className="rounded-md border border-border p-3 text-center">
                    <StatusBadge status="LOW_STOCK" />
                    <p className="mt-2 text-2xl font-bold text-foreground">
                      {data.inventorySummary.lowStock}
                    </p>
                  </div>
                  <div className="rounded-md border border-border p-3 text-center">
                    <StatusBadge status="OUT_OF_STOCK" />
                    <p className="mt-2 text-2xl font-bold text-foreground">
                      {data.inventorySummary.outOfStock}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Store Snapshot</CardTitle>
                  <CardDescription>
                    Active catalog and community counts
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-3">
                  <Link
                    href={adminRoutes.products}
                    className="flex items-center gap-3 rounded-md border border-border p-3 transition-colors hover:bg-accent/50"
                  >
                    <ShoppingBag className="size-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Active Products
                      </p>
                      <p className="text-lg font-bold text-foreground">
                        {data.storeSummary.activeProducts}
                      </p>
                    </div>
                  </Link>

                  <Link
                    href={adminRoutes.customers}
                    className="flex items-center gap-3 rounded-md border border-border p-3 transition-colors hover:bg-accent/50"
                  >
                    <Users className="size-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Active Customers
                      </p>
                      <p className="text-lg font-bold text-foreground">
                        {data.storeSummary.activeCustomers}
                      </p>
                    </div>
                  </Link>

                  <Link
                    href={adminRoutes.reviews}
                    className="flex items-center gap-3 rounded-md border border-border p-3 transition-colors hover:bg-accent/50"
                  >
                    <MessageSquare className="size-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Pending Reviews
                      </p>
                      <p className="text-lg font-bold text-foreground">
                        {data.storeSummary.pendingReviews}
                      </p>
                    </div>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
