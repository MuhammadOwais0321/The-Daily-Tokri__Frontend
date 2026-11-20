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
} as const;

export const adminRoutes = {
  dashboard: "/admin/dashboard",
  categories: "/admin/categories",
  products: "/admin/products",
  inventory: "/admin/inventory",
  orders: "/admin/orders",
  orderDetail: (id: string) => `/admin/orders/${id}`,
  customers: "/admin/customers",
  banners: "/admin/banners",
  theme: "/admin/theme",
} as const;
