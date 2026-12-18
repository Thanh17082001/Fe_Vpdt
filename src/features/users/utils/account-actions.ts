import { LOCKED_ROLE_CODE } from "@/features/roles/types";
import { PERMISSIONS, type PermissionKey } from "@/lib/constants/permissions";
import type { AccountAction, RoleAssignment, User } from "../types";

/**
 * Revoke is offered for live assignments, except an admin's own ADMIN: the API refuses it so the
 * tenant never loses its last administrator by accident.
 */
export function canRevokeAssignment(
  assignment: Pick<RoleAssignment, "revokedAt" | "role">,
  { canAssign, isSelf }: { canAssign: boolean; isSelf: boolean },
): boolean {
  if (!canAssign || assignment.revokedAt) return false;
  return !(isSelf && assignment.role.code === LOCKED_ROLE_CODE);
}

/**
 * Locked for a while after too many wrong passwords. `status` stays ACTIVE meanwhile, so only
 * `lockedUntil` tells it apart.
 */
export function isTemporarilyLocked(
  user: Pick<User, "status" | "lockedUntil">,
  now: number = Date.now(),
): boolean {
  if (user.status !== "ACTIVE" || !user.lockedUntil) return false;
  return Date.parse(user.lockedUntil) > now;
}

type AvailabilityInput = {
  user: Pick<User, "id" | "status" | "lockedUntil">;
  currentUserId: string;
  can: (permission: PermissionKey) => boolean;
  now?: number;
};

/**
 * Account actions to offer for a row. Mirrors the API rules (no lock or reset on yourself, lock
 * only active accounts, unlock locked or temporarily locked ones) so users are not shown buttons
 * that can only fail.
 */
export function availableAccountActions({
  user,
  currentUserId,
  can,
  now,
}: AvailabilityInput): AccountAction[] {
  if (user.id === currentUserId) return [];
  const canLock = can(PERMISSIONS.User.Lock);
  const actions: AccountAction[] = [];
  if (canLock && user.status === "ACTIVE") actions.push("lock");
  if (canLock && (user.status === "LOCKED" || isTemporarilyLocked(user, now))) {
    actions.push("unlock");
  }
  if (can(PERMISSIONS.User.ResetPassword) && user.status !== "DISABLED") actions.push("reset");
  return actions;
}
