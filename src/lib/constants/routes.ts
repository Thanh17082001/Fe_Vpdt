export const ROUTES = {
  AUTH: {
    LOGIN: "/login",
    CHANGE_PASSWORD: "/change-password",
  },
  FORBIDDEN: "/forbidden",
  NOT_FOUND: "/404",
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
  ADMIN: {
    USERS: {
      INDEX: "/admin/users",
      BY_ROLE: (roleId: string) => `/admin/users?roleId=${encodeURIComponent(roleId)}`,
      DETAILS: (id: string) => `/admin/users/${id}`,
    },
    ROLES: {
      INDEX: "/admin/roles",
      NEW: "/admin/roles/new",
      DETAILS: (id: string) => `/admin/roles/${id}`,
    },
    AUDIT_LOGS: {
      INDEX: "/admin/audit-logs",
      BY_ACTOR: (actorId: string) => `/admin/audit-logs?actorId=${encodeURIComponent(actorId)}`,
    },
    ORG_UNITS: {
      COMPANIES: "/admin/org-units/companies",
      BRANCHES: "/admin/org-units/branches",
      DEPARTMENTS: "/admin/org-units/departments",
      POSITIONS: "/admin/org-units/positions",
      JOB_TITLES: "/admin/org-units/job-titles",
    },
  },
} as const;

/** Paths reachable without a session. Everything else requires login (see middleware). */
export const PUBLIC_PATHS: readonly string[] = [ROUTES.AUTH.LOGIN];
