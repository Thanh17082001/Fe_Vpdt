import { describe, expect, it } from "vitest";
import {
  availableAccountActions,
  canRevokeAssignment,
  isTemporarilyLocked,
} from "@/features/users/utils/account-actions";
import type { PermissionKey } from "@/lib/constants/permissions";

const canAll = () => true;
const canOnly =
  (...keys: PermissionKey[]) =>
  (permission: PermissionKey) =>
    keys.includes(permission);

describe("availableAccountActions", () => {
  it("offers nothing on your own account", () => {
    expect(
      availableAccountActions({
        user: { id: "me", status: "ACTIVE", lockedUntil: null },
        currentUserId: "me",
        can: canAll,
      }),
    ).toEqual([]);
  });

  it("offers lock on active accounts and unlock on locked ones", () => {
    const active = availableAccountActions({
      user: { id: "u", status: "ACTIVE", lockedUntil: null },
      currentUserId: "me",
      can: canAll,
    });
    const locked = availableAccountActions({
      user: { id: "u", status: "LOCKED", lockedUntil: null },
      currentUserId: "me",
      can: canAll,
    });
    expect(active).toEqual(["lock", "reset"]);
    expect(locked).toEqual(["unlock", "reset"]);
  });

  it("follows the permissions held", () => {
    const user = { id: "u", status: "ACTIVE" as const, lockedUntil: null };
    expect(
      availableAccountActions({ user, currentUserId: "me", can: canOnly("User.ResetPassword") }),
    ).toEqual(["reset"]);
    expect(
      availableAccountActions({ user, currentUserId: "me", can: canOnly("User.View") }),
    ).toEqual([]);
  });

  it("offers nothing on disabled accounts", () => {
    const user = { id: "u", status: "DISABLED" as const, lockedUntil: null };
    expect(availableAccountActions({ user, currentUserId: "me", can: canAll })).toEqual([]);
  });
});

const NOW = Date.parse("2026-12-18T10:00:00Z");
const LATER = "2026-12-18T10:15:00Z";
const EARLIER = "2026-12-18T09:45:00Z";

describe("isTemporarilyLocked", () => {
  it("is true for an active account locked until a future time", () => {
    expect(isTemporarilyLocked({ status: "ACTIVE", lockedUntil: LATER }, NOW)).toBe(true);
  });

  it("is false once the lock has expired or when there is none", () => {
    expect(isTemporarilyLocked({ status: "ACTIVE", lockedUntil: EARLIER }, NOW)).toBe(false);
    expect(isTemporarilyLocked({ status: "ACTIVE", lockedUntil: null }, NOW)).toBe(false);
  });

  it("is false for accounts an administrator locked", () => {
    expect(isTemporarilyLocked({ status: "LOCKED", lockedUntil: LATER }, NOW)).toBe(false);
  });
});

describe("availableAccountActions with a temporary lock", () => {
  it("offers unlock on an active account that is temporarily locked", () => {
    expect(
      availableAccountActions({
        user: { id: "u", status: "ACTIVE", lockedUntil: LATER },
        currentUserId: "me",
        can: canAll,
        now: NOW,
      }),
    ).toEqual(["lock", "unlock", "reset"]);
  });
});

describe("canRevokeAssignment", () => {
  const admin = { revokedAt: null, role: { id: "r1", code: "ADMIN", name: "Quản trị" } };
  const hr = { revokedAt: null, role: { id: "r2", code: "HR", name: "Nhân sự" } };

  it("hides revoke on your own ADMIN role only", () => {
    expect(canRevokeAssignment(admin, { canAssign: true, isSelf: true })).toBe(false);
    expect(canRevokeAssignment(hr, { canAssign: true, isSelf: true })).toBe(true);
    expect(canRevokeAssignment(admin, { canAssign: true, isSelf: false })).toBe(true);
  });

  it("needs the permission and a live assignment", () => {
    expect(canRevokeAssignment(hr, { canAssign: false, isSelf: false })).toBe(false);
    expect(
      canRevokeAssignment({ ...hr, revokedAt: "2026-12-01" }, { canAssign: true, isSelf: false }),
    ).toBe(false);
  });
});
