import { Badge, type BadgeProps } from "@/components/ui/badge";

const STATUS_VARIANTS: Record<string, BadgeProps["variant"]> = {
  IN_STOCK: "success",
  CONFIRMED: "info",
  PROCESSING: "info",
  READY_FOR_PICKUP: "info",
  READY_FOR_DELIVERY: "info",
  DELIVERED: "success",
  PAID: "success",
  ACTIVE: "success",
  APPROVED: "success",
  LOW_STOCK: "warning",
  PENDING: "warning",
  REFUND_PENDING: "warning",
  UNPAID: "warning",
  OUT_OF_STOCK: "destructive",
  REJECTED: "destructive",
  EXPIRED: "destructive",
  CANCELLED: "destructive",
  CANCELED: "destructive",
  FAILED: "destructive",
  INACTIVE: "secondary",
  DEPLETED: "secondary",
  REFUNDED: "secondary",
  RECEIVED: "success",
  ADJUSTMENT_INCREASE: "success",
  RELEASED: "info",
  ADJUSTMENT_DECREASE: "warning",
  CONSUMED: "secondary",
};

function formatStatusLabel(status: string): string {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export interface StatusBadgeProps {
  status: string;
  label?: string;
}

/** Semantic status badge for orders, payments, stock, and user accounts. */
export function StatusBadge({ status, label }: StatusBadgeProps) {
  const variant = STATUS_VARIANTS[status.toUpperCase()] ?? "outline";
  return <Badge variant={variant}>{label ?? formatStatusLabel(status)}</Badge>;
}
