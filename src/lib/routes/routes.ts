/** Centralized client-side route constants (avoid hardcoding route strings in components). */
export const publicRoutes = {
  home: "/",
  login: "/login",
  register: "/register",
  verifyEmail: "/verify-email",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  shop: "/shop",
} as const;

export const customerRoutes = {
  cart: "/cart",
  checkout: "/checkout",
  orders: "/orders",
  orderDetail: (id: string) => `/orders/${id}`,
  addresses: "/addresses",
  profile: "/profile",
} as const;

export const adminRoutes = {
  dashboard: "/admin/dashboard",
  categories: "/admin/categories",
  brands: "/admin/brands",
  suppliers: "/admin/suppliers",
  products: "/admin/products",
  inventory: "/admin/inventory",
  orders: "/admin/orders",
  orderDetail: (id: string) => `/admin/orders/${id}`,
  customers: "/admin/customers",
  reviews: "/admin/reviews",
  banners: "/admin/banners",
  theme: "/admin/theme",
  auditLogs: "/admin/audit-logs",
} as const;
