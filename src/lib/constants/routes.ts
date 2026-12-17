export const ROUTES = {
  AUTH: {
    LOGIN: "/login",
    REGISTER: "/register",
    FORGOT_PASSWORD: "/forgot-password",
  },
  DASHBOARD: {
    HOME: "/",
    ANALYTICS: "/analytics",
    ORDERS: {
      INDEX: "/orders",
      DETAILS: (id: string | number) => `/orders/${id}`,
      EXPORT: "/orders/export",
    },
    PRODUCTS: {
      INDEX: "/products",
      NEW: "/products/new",
      EDIT: (id: string | number) => `/products/${id}/edit`,
    },
    SETTINGS: {
      PROFILE: "/settings",
      BILLING: "/settings/billing",
      SECURITY: "/settings/security",
    },
    EXAMPLES: {
      INDEX: "/examples/list",
      NEW: "/examples/new",
      DETAILS: (id: string | number) => `/examples/${id}`,
      EDIT: (id: string | number) => `/examples/${id}/edit`,
    },
  },
} as const;
