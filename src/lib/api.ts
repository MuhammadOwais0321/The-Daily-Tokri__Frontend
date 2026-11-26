import { config } from "./config";

const BASE_URL = config.apiUrl.replace(/\/+$/, "");

/** Public and customer-facing backend API endpoints (aligned with NestJS `api/v1` controllers). */
export const API_ENDPOINTS = {
  health: `${BASE_URL}/health`,
  theme: {
    get: `${BASE_URL}/theme`,
  },
  banners: {
    list: `${BASE_URL}/banners`,
  },
  auth: {
    register: `${BASE_URL}/auth/register`,
    verifyEmail: `${BASE_URL}/auth/verify-email`,
    resendVerification: `${BASE_URL}/auth/resend-verification`,
    login: `${BASE_URL}/auth/login`,
    logout: `${BASE_URL}/auth/logout`,
    refresh: `${BASE_URL}/auth/refresh`,
    forgotPassword: `${BASE_URL}/auth/forgot-password`,
    resetPassword: `${BASE_URL}/auth/reset-password`,
    changePassword: `${BASE_URL}/auth/change-password`,
    me: `${BASE_URL}/auth/me`,
  },
  user: {
    me: `${BASE_URL}/user/me`,
    stats: `${BASE_URL}/user/me/stats`,
    preferences: `${BASE_URL}/user/preferences`,
    update: `${BASE_URL}/user`,
    delete: `${BASE_URL}/user`,
  },
  categories: {
    list: `${BASE_URL}/categories`,
    tree: `${BASE_URL}/categories/tree`,
    bySlug: (slug: string) => `${BASE_URL}/categories/slug/${slug}`,
    detail: (id: string) => `${BASE_URL}/categories/${id}`,
  },
  products: {
    list: `${BASE_URL}/products`,
    bySlug: (slug: string) => `${BASE_URL}/products/slug/${slug}`,
    detail: (id: string) => `${BASE_URL}/products/${id}`,
  },
  addresses: {
    list: `${BASE_URL}/addresses`,
    create: `${BASE_URL}/addresses`,
    detail: (id: string) => `${BASE_URL}/addresses/${id}`,
    update: (id: string) => `${BASE_URL}/addresses/${id}`,
    delete: (id: string) => `${BASE_URL}/addresses/${id}`,
    setDefault: (id: string) => `${BASE_URL}/addresses/${id}/default`,
  },
  cart: {
    get: `${BASE_URL}/cart`,
    clear: `${BASE_URL}/cart`,
    items: `${BASE_URL}/cart/items`,
    item: (id: string) => `${BASE_URL}/cart/items/${id}`,
  },
  orders: {
    create: `${BASE_URL}/orders`,
    listMy: `${BASE_URL}/orders/me`,
    detailMy: (id: string) => `${BASE_URL}/orders/me/${id}`,
    cancelMy: (id: string) => `${BASE_URL}/orders/me/${id}/cancel`,
  },
  payments: {
    initiate: `${BASE_URL}/payments/initiate`,
    mockComplete: (id: string) => `${BASE_URL}/payments/${id}/mock-complete`,
  },
  reviews: {
    listMy: `${BASE_URL}/reviews/my`,
    byProduct: (productId: string) => `${BASE_URL}/reviews/product/${productId}`,
    create: `${BASE_URL}/reviews`,
    detail: (id: string) => `${BASE_URL}/reviews/${id}`,
    update: (id: string) => `${BASE_URL}/reviews/${id}`,
    delete: (id: string) => `${BASE_URL}/reviews/${id}`,
    uploadImages: (id: string) => `${BASE_URL}/reviews/${id}/images`,
    deleteImage: (id: string, imageId: string) =>
      `${BASE_URL}/reviews/${id}/images/${imageId}`,
  },
  notifications: {
    list: `${BASE_URL}/notifications`,
    unreadCount: `${BASE_URL}/notifications/unread-count`,
    stream: `${BASE_URL}/notifications/stream`,
    readAll: `${BASE_URL}/notifications/read-all`,
    markRead: (id: string) => `${BASE_URL}/notifications/${id}/read`,
  },
} as const;

/** Admin-only backend API endpoints. */
export const ADMIN_API_ENDPOINTS = {
  dashboard: `${BASE_URL}/admin/dashboard`,
  dashboardExport: `${BASE_URL}/admin/dashboard/export`,
  theme: {
    update: `${BASE_URL}/admin/theme`,
  },
  banners: {
    list: `${BASE_URL}/admin/banners`,
    create: `${BASE_URL}/admin/banners`,
    detail: (id: string) => `${BASE_URL}/admin/banners/${id}`,
    update: (id: string) => `${BASE_URL}/admin/banners/${id}`,
    replaceImage: (id: string) => `${BASE_URL}/admin/banners/${id}/image`,
    delete: (id: string) => `${BASE_URL}/admin/banners/${id}`,
  },
  categories: {
    list: `${BASE_URL}/admin/categories`,
    tree: `${BASE_URL}/admin/categories/tree`,
    create: `${BASE_URL}/admin/categories`,
    detail: (id: string) => `${BASE_URL}/admin/categories/${id}`,
    update: (id: string) => `${BASE_URL}/admin/categories/${id}`,
    delete: (id: string) => `${BASE_URL}/admin/categories/${id}`,
    uploadImage: (id: string) => `${BASE_URL}/admin/categories/${id}/image`,
    deleteImage: (id: string) => `${BASE_URL}/admin/categories/${id}/image`,
  },
  brands: {
    list: `${BASE_URL}/admin/brands`,
    create: `${BASE_URL}/admin/brands`,
    detail: (id: string) => `${BASE_URL}/admin/brands/${id}`,
    update: (id: string) => `${BASE_URL}/admin/brands/${id}`,
    delete: (id: string) => `${BASE_URL}/admin/brands/${id}`,
    uploadLogo: (id: string) => `${BASE_URL}/admin/brands/${id}/logo`,
    deleteLogo: (id: string) => `${BASE_URL}/admin/brands/${id}/logo`,
  },
  suppliers: {
    list: `${BASE_URL}/admin/suppliers`,
    create: `${BASE_URL}/admin/suppliers`,
    detail: (id: string) => `${BASE_URL}/admin/suppliers/${id}`,
    update: (id: string) => `${BASE_URL}/admin/suppliers/${id}`,
    delete: (id: string) => `${BASE_URL}/admin/suppliers/${id}`,
  },
  products: {
    list: `${BASE_URL}/admin/products`,
    create: `${BASE_URL}/admin/products`,
    detail: (id: string) => `${BASE_URL}/admin/products/${id}`,
    update: (id: string) => `${BASE_URL}/admin/products/${id}`,
    delete: (id: string) => `${BASE_URL}/admin/products/${id}`,
    uploadImages: (id: string) => `${BASE_URL}/admin/products/${id}/images`,
    updateImage: (id: string, imageId: string) =>
      `${BASE_URL}/admin/products/${id}/images/${imageId}`,
    deleteImage: (id: string, imageId: string) =>
      `${BASE_URL}/admin/products/${id}/images/${imageId}`,
    allergens: (id: string) => `${BASE_URL}/admin/products/${id}/allergens`,
    deleteAllergen: (id: string, allergenId: string) =>
      `${BASE_URL}/admin/products/${id}/allergens/${allergenId}`,
  },
  inventory: {
    list: `${BASE_URL}/admin/inventory`,
    availableProducts: `${BASE_URL}/admin/inventory/available-products`,
    allTransactions: `${BASE_URL}/admin/inventory/transactions`,
    create: `${BASE_URL}/admin/inventory`,
    detail: (id: string) => `${BASE_URL}/admin/inventory/${id}`,
    update: (id: string) => `${BASE_URL}/admin/inventory/${id}`,
    adjustments: `${BASE_URL}/admin/inventory/adjustments`,
    transactions: (id: string) => `${BASE_URL}/admin/inventory/${id}/transactions`,
  },
  batches: {
    list: `${BASE_URL}/admin/batches`,
    create: `${BASE_URL}/admin/batches`,
    detail: (id: string) => `${BASE_URL}/admin/batches/${id}`,
    update: (id: string) => `${BASE_URL}/admin/batches/${id}`,
  },
  orders: {
    list: `${BASE_URL}/admin/orders`,
    detail: (id: string) => `${BASE_URL}/admin/orders/${id}`,
    updateStatus: (id: string) => `${BASE_URL}/admin/orders/${id}/status`,
    cancel: (id: string) => `${BASE_URL}/admin/orders/${id}/cancel`,
  },
  reviews: {
    list: `${BASE_URL}/admin/reviews`,
    detail: (id: string) => `${BASE_URL}/admin/reviews/${id}`,
    updateStatus: (id: string) => `${BASE_URL}/admin/reviews/${id}/status`,
    reply: (id: string) => `${BASE_URL}/admin/reviews/${id}/reply`,
    deleteReply: (id: string) => `${BASE_URL}/admin/reviews/${id}/reply`,
    delete: (id: string) => `${BASE_URL}/admin/reviews/${id}`,
  },
  customers: {
    list: `${BASE_URL}/user/list`,
    updateStatus: (id: string) => `${BASE_URL}/user/${id}/status`,
  },
  auditLogs: `${BASE_URL}/admin/audit-logs`,
} as const;
