"use client";

import { hasPermission } from "@/lib/auth/permissions";
import type { PermissionKey } from "@/lib/constants/permissions";
import { useSession } from "@/providers/session-provider";
import type { ResolvedScope } from "@/types/session";

/** `const can = useCan(); can(PERMISSIONS.User.Lock)`. Hides UI only; the API enforces. */
export function useCan(): (permission: PermissionKey) => boolean {
  const session = useSession();
  return (permission) => hasPermission(session, permission);
}

/** The user's data range for one permission, for unit-level checks such as `scopeCoversUnit`. */
export function useGrant(permission: PermissionKey): ResolvedScope | undefined {
  return useSession()?.grants[permission];
}

/** Renders children only when the user holds the permission (CAP-RBAC). */
export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: PermissionKey;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const can = useCan();
  return can(permission) ? children : fallback;
}
