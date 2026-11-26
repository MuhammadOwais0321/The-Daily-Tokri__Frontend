import type {
  StockStatus,
  StorageType,
  UnitOfMeasure,
} from "@/services/products/types";

export interface ICartItemProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: string;
  imageUrl: string | null;
  storageType: StorageType;
  unitOfMeasure: UnitOfMeasure;
  minimumOrderQuantity: number;
  maximumOrderQuantity: number;
  isActive: boolean;
  isVisible: boolean;
  stockStatus: StockStatus | string;
  availableStock?: number;
}

export interface ICartItemResponse {
  id: string;
  cartId: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  subtotal: string;
  isAvailable: boolean;
  maxAllowedQuantity: number;
  product: ICartItemProduct;
  createdAt: string;
  updatedAt: string;
}

export interface ICartResponse {
  id: string;
  userId: string;
  items: ICartItemResponse[];
  itemCount: number;
  totalQuantity: number;
  subtotal: string;
  shippingCost: string;
  grandTotal: string;
  createdAt: string;
  updatedAt: string;
}

export interface IAddToCartPayload {
  productId: string;
  quantity: number;
}

export interface IUpdateCartItemPayload {
  quantity: number;
}
