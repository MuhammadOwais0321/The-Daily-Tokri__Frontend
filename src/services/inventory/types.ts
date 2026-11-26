import type { IPaginatedResponse } from "@/lib/types/pagination";
import type { StockStatus } from "@/services/products/types";

export type TransactionType =
  | "RECEIVED"
  | "ADJUSTMENT_INCREASE"
  | "ADJUSTMENT_DECREASE"
  | "CONSUMED"
  | "RELEASED";

export const TRANSACTION_TYPE_OPTIONS: readonly {
  value: TransactionType;
  label: string;
}[] = [
  { value: "RECEIVED", label: "Received" },
  { value: "ADJUSTMENT_INCREASE", label: "Adjustment (+)" },
  { value: "ADJUSTMENT_DECREASE", label: "Adjustment (-)" },
  { value: "CONSUMED", label: "Consumed (Order)" },
  { value: "RELEASED", label: "Released (Cancel)" },
];

export type AdjustmentReason =
  | "RESTOCK"
  | "RECOUNT"
  | "MANUAL_CORRECTION"
  | "DAMAGE"
  | "RETURN_TO_SUPPLIER";

export const ADJUSTMENT_REASONS: readonly {
  value: AdjustmentReason;
  label: string;
  negativeOnly?: boolean;
}[] = [
  { value: "RESTOCK", label: "Restock (+)" },
  { value: "RECOUNT", label: "Recount (+/-)" },
  { value: "MANUAL_CORRECTION", label: "Manual Correction (+/-)" },
  { value: "DAMAGE", label: "Damage (- only)", negativeOnly: true },
  {
    value: "RETURN_TO_SUPPLIER",
    label: "Return to Supplier (- only)",
    negativeOnly: true,
  },
];

export interface IInventoryTransaction {
  id: string;
  inventoryId: string;
  type: TransactionType;
  quantity: number;
  reason: AdjustmentReason | null;
  note: string | null;
  performedBy: string | null;
  orderItemId: string | null;
  productName?: string;
  productSku?: string;
  createdAt: string;
}

export interface IInventorySummary {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  productSlug: string;
  price: string;
  categoryName?: string | null;
  batchTracked: boolean;
  qtyOnHand: number;
  lowStockThreshold: number;
  stockStatus: StockStatus;
  batchCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type BatchStatus = "ACTIVE" | "EXPIRED" | "DEPLETED";

export interface IInventoryBatch {
  id: string;
  batchCode: string;
  qtyOnHand: number;
  expiryDate: string;
  status: BatchStatus;
  createdAt: string;
  updatedAt: string;
}

export interface IInventoryResponse extends IInventorySummary {
  batches: IInventoryBatch[];
  recentTransactions: IInventoryTransaction[];
}

export interface IAvailableProduct {
  id: string;
  name: string;
  sku: string;
  slug: string;
  price: string;
  batchTracked: boolean;
  categoryName?: string | null;
}

export type IInventoryListResponse = IPaginatedResponse<IInventorySummary>;
export type ITransactionListResponse = IPaginatedResponse<IInventoryTransaction>;
export type IAvailableProductListResponse = IPaginatedResponse<IAvailableProduct>;

export interface IInventoryListParams {
  page?: number;
  limit?: number;
  stockStatus?: StockStatus;
  search?: string;
}

export interface IInventoryTransactionsParams {
  page?: number;
  limit?: number;
  q?: string;
  productId?: string;
  inventoryId?: string;
  type?: TransactionType;
  dateFrom?: string;
  dateTo?: string;
}

export interface ICreateInventoryPayload {
  productId: string;
  qtyOnHand: number;
  lowStockThreshold?: number;
  batch?: {
    expiryDate: string;
  };
}

export interface IAdjustInventoryPayload {
  inventoryId: string;
  batchId?: string;
  quantity: number;
  reason: AdjustmentReason;
  note?: string;
}

export interface IUpdateInventoryPayload {
  lowStockThreshold?: number;
  batchId?: string;
  expiryDate?: string;
}
