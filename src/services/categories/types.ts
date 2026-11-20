import type { IPaginatedResponse } from "@/lib/types/pagination";

export const CATEGORY_MAX_DEPTH = 2; // Levels: 0 (root), 1 (sub), 2 (sub-sub/leaf)
export const MAX_BEST_CATEGORIES = 4;
export const MAX_CATEGORY_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

export interface ICategoryParentSummary {
  id: string;
  name: string;
  slug: string;
  depth: number;
}

export interface ICategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  parentId: string | null;
  parent?: ICategoryParentSummary | null;
  children?: ICategory[];
  depth: number;
  path: string | null;
  isLeaf: boolean;
  bestCategory: boolean;
  isActive: boolean;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ICategoryTreeNode extends ICategory {
  children: ICategoryTreeNode[];
}

export type ICategoryListResponse = IPaginatedResponse<ICategory>;

export interface ICategoryListParams {
  page?: number;
  limit?: number;
  search?: string;
  parentId?: string;
  bestCategory?: boolean;
  isActive?: boolean;
  isLeaf?: boolean;
  depth?: number;
  sortBy?: "name" | "createdAt" | "depth" | "updatedAt";
  sortOrder?: "asc" | "desc";
}

export interface ICreateCategoryPayload {
  name: string;
  description?: string;
  parentId?: string;
  bestCategory?: boolean;
  isActive?: boolean;
}

export interface IUpdateCategoryPayload {
  name?: string;
  description?: string;
  parentId?: string | null;
  bestCategory?: boolean;
  isActive?: boolean;
}
