import type { IPaginatedResponse } from "@/lib/types/pagination";
import type { BatchStatus, IInventoryBatch } from "@/services/inventory/types";

export interface IBatchDetail extends IInventoryBatch {
  inventoryId: string;
  productId: string;
  productName: string;
  productSku: string;
  categoryName?: string | null;
}

export type IBatchListResponse = IPaginatedResponse<IBatchDetail>;

export interface IBatchListParams {
  page?: number;
  limit?: number;
  inventoryId?: string;
  productId?: string;
  categoryId?: string;
  status?: BatchStatus;
  expiryFrom?: string;
  expiryTo?: string;
  search?: string;
}

export interface ICreateBatchPayload {
  inventoryId: string;
  qtyOnHand: number;
  expiryDate: string;
  note?: string;
}

export interface IUpdateBatchPayload {
  expiryDate: string;
}
