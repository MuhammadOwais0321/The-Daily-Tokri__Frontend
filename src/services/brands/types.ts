import type { IPaginatedResponse } from "@/lib/types/pagination";

export const MAX_BRAND_LOGO_SIZE = 5 * 1024 * 1024; // 5 MB

export interface IBrand {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  isActive: boolean;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

export type IBrandListResponse = IPaginatedResponse<IBrand>;

export interface IBrandListParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface ICreateBrandPayload {
  name: string;
  isActive?: boolean;
}

export type IUpdateBrandPayload = Partial<ICreateBrandPayload>;
