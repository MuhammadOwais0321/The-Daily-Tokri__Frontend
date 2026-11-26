import type { IPaginatedResponse } from "@/lib/types/pagination";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY_FOR_PICKUP"
  | "READY_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUND_PENDING";

export type PaymentStatus =
  | "UNPAID"
  | "PAID"
  | "FAILED"
  | "CANCELED"
  | "REFUNDED";

export type DeliveryType = "DELIVERY" | "PICKUP";

export type CustomerCancelReason =
  | "CHANGED_MIND"
  | "ORDERED_BY_MISTAKE"
  | "FOUND_BETTER_PRICE"
  | "DELIVERY_TOO_LONG"
  | "OTHER";

export type AdminCancelReason =
  | "CUSTOMER_REQUEST"
  | "OUT_OF_STOCK"
  | "PAYMENT_ISSUE"
  | "OTHER";

export const CUSTOMER_CANCELLABLE_STATUSES: readonly OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
];

export const ADMIN_CANCELLABLE_STATUSES: readonly OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_PICKUP",
  "READY_FOR_DELIVERY",
];

export const ADMIN_ALLOWED_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: [],
  CONFIRMED: ["PROCESSING"],
  PROCESSING: ["READY_FOR_PICKUP", "READY_FOR_DELIVERY"],
  READY_FOR_PICKUP: ["DELIVERED"],
  READY_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  REFUND_PENDING: [],
};

export const CUSTOMER_CANCEL_REASON_OPTIONS: readonly {
  value: CustomerCancelReason;
  label: string;
}[] = [
  { value: "CHANGED_MIND", label: "Changed my mind" },
  { value: "ORDERED_BY_MISTAKE", label: "Ordered by mistake" },
  { value: "FOUND_BETTER_PRICE", label: "Found a better price" },
  { value: "DELIVERY_TOO_LONG", label: "Delivery takes too long" },
  { value: "OTHER", label: "Other reason" },
];

export const ADMIN_CANCEL_REASON_OPTIONS: readonly {
  value: AdminCancelReason;
  label: string;
}[] = [
  { value: "CUSTOMER_REQUEST", label: "Customer request" },
  { value: "OUT_OF_STOCK", label: "Item out of stock" },
  { value: "PAYMENT_ISSUE", label: "Payment issue" },
  { value: "OTHER", label: "Other reason" },
];

export const PAYMENT_STATUS_FILTER_OPTIONS: readonly {
  value: string;
  label: string;
}[] = [
  { value: "ALL", label: "All payment statuses" },
  { value: "UNPAID", label: "Unpaid" },
  { value: "PAID", label: "Paid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELED", label: "Canceled" },
  { value: "REFUNDED", label: "Refunded" },
];

export const DELIVERY_TYPE_FILTER_OPTIONS: readonly {
  value: string;
  label: string;
}[] = [
  { value: "ALL", label: "All delivery types" },
  { value: "DELIVERY", label: "Delivery" },
  { value: "PICKUP", label: "Store Pickup" },
];

export const ORDER_STATUS_FILTER_OPTIONS: readonly {
  value: string;
  label: string;
}[] = [
  { value: "ALL", label: "All statuses" },
  { value: "PENDING", label: "Pending Payment" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PROCESSING", label: "Processing" },
  { value: "READY_FOR_PICKUP", label: "Ready for Pickup" },
  { value: "READY_FOR_DELIVERY", label: "Ready for Delivery" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "REFUND_PENDING", label: "Refund Pending" },
  { value: "CANCELLED", label: "Cancelled" },
];

export interface IOrderItemProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  imageUrl: string | null;
}

export interface IOrderItemResponse {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: string;
  subtotal: string;
  product?: IOrderItemProduct;
  createdAt: string;
}

export interface IOrderAddressResponse {
  id: string;
  orderId: string;
  addressLine: string;
  city: string;
  county: string;
  postcode: string;
  createdAt: string;
}

export interface IOrderPaymentResponse {
  id: string;
  gatewayRef: string;
  amount: string;
  status: PaymentStatus;
  paidAt: string | null;
  refundedAt: string | null;
}

export interface IOrderUserResponse {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

export interface IOrderResponse {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryType: DeliveryType;
  subtotal: string;
  shippingCost: string;
  total: string;
  pickupScheduledAt: string | null;
  paymentExpiresAt: string | null;
  customerNotes: string | null;
  confirmedAt: string | null;
  processedAt: string | null;
  readyAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  cancellationNote: string | null;
  createdAt: string;
  updatedAt: string;
  items: IOrderItemResponse[];
  address: IOrderAddressResponse | null;
  user?: IOrderUserResponse;
  payments?: IOrderPaymentResponse[];
}

export type IOrderListResponse = IPaginatedResponse<IOrderResponse>;

export interface IOrderShippingAddressPayload {
  addressLine: string;
  city: string;
  county: string;
  postcode: string;
}

export interface ICreateOrderPayload {
  deliveryType: DeliveryType;
  addressId?: string;
  shippingAddress?: IOrderShippingAddressPayload;
  pickupScheduledAt?: string;
  customerNotes?: string;
}

export interface IListCustomerOrdersParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  search?: string;
}

export interface IListAdminOrdersParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  deliveryType?: DeliveryType;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: "createdAt" | "total" | "status" | "date";
  sortOrder?: "asc" | "desc";
}

export interface ICancelCustomerOrderPayload {
  reason: CustomerCancelReason;
  note?: string;
}

export interface ICancelAdminOrderPayload {
  reason: AdminCancelReason;
  note?: string;
}

export interface IUpdateOrderStatusPayload {
  status: OrderStatus;
}
