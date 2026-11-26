import type { IPaginatedResponse } from "@/lib/types/pagination";

export const MAX_PRODUCT_IMAGES = 3;
export const MAX_PRODUCT_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

export type StorageType = "AMBIENT" | "CHILLED" | "FROZEN";
export type UnitOfMeasure = "PIECE" | "KG" | "GRAM" | "LITRE" | "ML" | "PACK";
export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
export type AllergenPresence = "CONTAINS" | "MAY_CONTAIN" | "FREE_FROM";

export const ALLERGEN_PRESENCE_OPTIONS: readonly {
  value: AllergenPresence;
  label: string;
}[] = [
  { value: "CONTAINS", label: "Contains" },
  { value: "MAY_CONTAIN", label: "May Contain" },
  { value: "FREE_FROM", label: "Free From" },
];

export const UK_ALLERGENS: readonly { value: string; label: string }[] = [
  { value: "CELERY", label: "Celery" },
  { value: "GLUTEN", label: "Cereals containing Gluten" },
  { value: "CRUSTACEANS", label: "Crustaceans" },
  { value: "EGGS", label: "Eggs" },
  { value: "FISH", label: "Fish" },
  { value: "LUPIN", label: "Lupin" },
  { value: "MILK", label: "Milk" },
  { value: "MOLLUSCS", label: "Molluscs" },
  { value: "MUSTARD", label: "Mustard" },
  { value: "TREE_NUTS", label: "Tree Nuts" },
  { value: "PEANUTS", label: "Peanuts" },
  { value: "SESAME", label: "Sesame Seeds" },
  { value: "SOYA", label: "Soya" },
  { value: "SULPHITES", label: "Sulphur Dioxide / Sulphites" },
];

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

export interface IProductAllergen {
  id: string;
  allergen: string;
  presence: AllergenPresence;
  createdAt: string;
}

export function formatAllergenLabel(allergen: string): string {
  const match = UK_ALLERGENS.find((item) => item.value === allergen.toUpperCase());
  if (match) return match.label;
  return allergen
    .toLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function getAllergenPresenceBadgeProps(presence: AllergenPresence): {
  label: string;
  variant: "destructive" | "warning" | "success";
} {
  switch (presence) {
    case "CONTAINS":
      return { label: "Contains", variant: "destructive" };
    case "MAY_CONTAIN":
      return { label: "May Contain", variant: "warning" };
    case "FREE_FROM":
      return { label: "Free From", variant: "success" };
  }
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
  /** Capped effective max order qty when backend restricts below `maximumOrderQuantity` due to low stock. */
  maxAllowedQuantity?: number;
  images: IProductImage[];
  allergens?: IProductAllergen[];
  createdAt: string;
  updatedAt: string;
}

export interface IAdminProduct extends IPublicProduct {
  barcode: string | null;
  batchTracked: boolean;
  isActive: boolean;
  isVisible: boolean;
  supplierId: string | null;
  supplier?: {
    id: string;
    name: string;
  } | null;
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
  /** Capped effective max order qty when backend restricts below `maximumOrderQuantity` due to low stock. */
  maxAllowedQuantity?: number;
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
  brandId?: string;
  supplierId?: string;
  storageType?: StorageType;
  minPrice?: number;
  maxPrice?: number;
  isActive?: boolean;
  allergens?: string[];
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
  brandId?: string;
  supplierId?: string;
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

export type IUpdateProductPayload = Partial<
  Omit<ICreateProductPayload, "brandId" | "supplierId">
> & {
  brandId?: string | null;
  supplierId?: string | null;
};

export interface ICreateProductAllergenPayload {
  allergen: string;
  presence: AllergenPresence;
}
