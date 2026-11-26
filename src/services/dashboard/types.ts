import type { OrderStatus } from "@/services/orders/types";

export type DashboardPeriod =
  | "today"
  | "yesterday"
  | "last_7"
  | "last_30"
  | "this_month"
  | "last_month";

export type ComparisonTrend = "up" | "down" | "neutral";

export const DASHBOARD_PERIOD_OPTIONS: readonly {
  value: DashboardPeriod;
  label: string;
}[] = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "last_7", label: "Last 7 Days" },
  { value: "last_30", label: "Last 30 Days" },
  { value: "this_month", label: "This Month" },
  { value: "last_month", label: "Last Month" },
];

export interface IKpiComparison<T extends number | string> {
  current: T;
  previous: T;
  percentageChange: number;
  trend: ComparisonTrend;
}

export interface IDashboardKpis {
  revenue: IKpiComparison<string>;
  totalOrders: IKpiComparison<number>;
  paidOrders: IKpiComparison<number>;
  averageOrderValue: IKpiComparison<string>;
  newCustomers: IKpiComparison<number>;
}

export interface IDashboardResponse {
  period: DashboardPeriod;
  dateRange: {
    currentStart: string;
    currentEnd: string;
    previousStart: string;
    previousEnd: string;
  };
  kpis: IDashboardKpis;
  ordersByStatus: Record<OrderStatus, number>;
  inventorySummary: {
    inStock: number;
    lowStock: number;
    outOfStock: number;
  };
  storeSummary: {
    activeProducts: number;
    activeCustomers: number;
    pendingReviews: number;
  };
}
