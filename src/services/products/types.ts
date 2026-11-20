import type { IPaginatedResponse } from "@/lib/types/pagination";

export const MAX_PRODUCT_IMAGES = 3;
export const MAX_PRODUCT_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

export type StorageType = "AMBIENT" | "CHILLED" | "FROZEN";
export type UnitOfMeasure = "PIECE" | "KG" | "GRAM" | "LITRE" | "ML" | "PACK";
export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export const STORAGE_TYPES: readonly StorageType[] = [
  "AMBIENT",
  "CHILLED",
  "FROZEN",
];

export const UNITS_OF_MEASURE: readonly UnitOfMeasure[] = [
  "PIECE",
  "KG",
  "GRAM",
  "LITRE",
  "ML",
  "PACK",
];

export interface IProductImage {
  id: string;
  url: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
  createdAt: string;
}

export interface IPublicProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string | null;
  price: string;
  minimumOrderQuantity: number;
  maximumOrderQuantity: number;
  storageType: StorageType;
  shelfLifeDays: number | null;
  unitOfMeasure: UnitOfMeasure;
  categoryId: string;
  category?: {
    id: string;
    name: string;
    slug: string;
    depth: number;
  } | null;
  brandId: string | null;
  brand?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  stockStatus?: StockStatus | string;
  images: IProductImage[];
  createdAt: string;
  updatedAt: string;
}

export interface IAdminProduct extends IPublicProduct {
  barcode: string | null;
  batchTracked: boolean;
  isActive: boolean;
  isVisible: boolean;
  supplierId: string | null;
  qtyOnHand?: number;
}

export interface IPublicProductSummary {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: string;
  minimumOrderQuantity: number;
  maximumOrderQuantity: number;
  storageType: StorageType;
  unitOfMeasure: UnitOfMeasure;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  brandName?: string | null;
  primaryImage?: string | null;
  stockStatus?: StockStatus | string;
  createdAt: string;
}

export interface IAdminProductSummary extends IPublicProductSummary {
  barcode: string | null;
  isActive: boolean;
  isVisible: boolean;
  qtyOnHand?: number;
  supplierName?: string | null;
}

export type IPublicProductListResponse = IPaginatedResponse<IPublicProductSummary>;
export type IAdminProductListResponse = IPaginatedResponse<IAdminProductSummary>;

export interface IProductListParams {
  page?: number;
  limit?: number;
  q?: string;
  categoryId?: string;
  storageType?: StorageType;
  minPrice?: number;
  maxPrice?: number;
  isActive?: boolean;
  sortBy?:
    | "a_z"
    | "z_a"
    | "price_low_to_high"
    | "price_high_to_low"
    | "recents"
    | "best_selling"
    | "newest";
  sortOrder?: "asc" | "desc";
}

export interface ICreateProductPayload {
  name: string;
  categoryId: string;
  description?: string;
  barcode?: string;
  price: number;
  minimumOrderQuantity: number;
  maximumOrderQuantity: number;
  storageType?: StorageType;
  shelfLifeDays?: number;
  unitOfMeasure?: UnitOfMeasure;
  batchTracked?: boolean;
  isActive?: boolean;
  isVisible?: boolean;
}

export type IUpdateProductPayload = Partial<ICreateProductPayload>;
