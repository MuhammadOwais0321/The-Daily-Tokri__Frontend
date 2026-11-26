import type { IPaginatedResponse } from "@/lib/types/pagination";

export interface ISupplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  contactPerson: string | null;
  address: string | null;
  isActive: boolean;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

export type ISupplierListResponse = IPaginatedResponse<ISupplier>;

export interface ISupplierListParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface ICreateSupplierPayload {
  name: string;
  email: string;
  phone: string;
  contactPerson?: string;
  address?: string;
  isActive?: boolean;
}

export type IUpdateSupplierPayload = Partial<ICreateSupplierPayload>;
