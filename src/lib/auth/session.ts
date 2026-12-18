import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import { apiFetch } from "@/lib/api/api-client";
import type { PermissionKey } from "@/lib/constants/permissions";
import { ROUTES } from "@/lib/constants/routes";
import { sessionSchema, type Session } from "@/types/session";
import { canSeeAudit, hasPermission } from "./permissions";

/** Current user with permissions and scopes; fetched once per request. */
export const getSession = cache(async (): Promise<Session> => {
  const res = await apiFetch<{ data: unknown }>("/me");
  return sessionSchema.parse(res.data);
});

/**
 * Server-side page gate: users without the permission get the 403 page and the page's data is
 * never fetched. Returns the session for convenience.
 */
export async function requirePermission(permission: PermissionKey): Promise<Session> {
  const session = await getSession();
  if (!hasPermission(session, permission)) redirect(ROUTES.FORBIDDEN);
  return session;
}

/** Action-side check (data-layer rule: actions verify the permission before calling the API). */
export async function currentUserCan(permission: PermissionKey): Promise<boolean> {
  return hasPermission(await getSession(), permission);
}

export async function currentUserCanSeeAudit(): Promise<boolean> {
  return canSeeAudit(await getSession());
}

/** For audit pages: a grant that can only return an empty list is treated as no access. */
export async function requireAuditView(): Promise<Session> {
  const session = await getSession();
  if (!canSeeAudit(session)) redirect(ROUTES.FORBIDDEN);
  return session;
}

export const PERMISSION_DENIED_MESSAGE = "Bạn không có quyền thực hiện thao tác này.";
