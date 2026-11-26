import type { IPaginatedResponse } from "@/lib/types/pagination";
import type { UserRole } from "@/services/auth/types";

export interface IAdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  isEmailVerified: boolean;
  totalOrders: number;
  totalSpent: string;
  lastLoginAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type IAdminCustomerListResponse = IPaginatedResponse<IAdminCustomer>;

export interface IListCustomersParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  includeDeleted?: boolean;
}

export interface IUpdateCustomerStatusPayload {
  isActive: boolean;
}
