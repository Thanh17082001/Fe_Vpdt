import { describe, expect, it } from "vitest";
import { roleUpdateSchema } from "@/features/roles/types";
import {
  buildRolePatch,
  deactivatesHolders,
  isEmptyPatch,
  isRoleStatusLocked,
} from "@/features/roles/utils/role-patch";

const role = {
  code: "ACCOUNTANT",
  name: "Kế toán",
  description: "Sổ sách",
  status: "ACTIVE" as const,
  isSystem: false,
};
const unchanged = { name: role.name, description: role.description, status: role.status };

describe("buildRolePatch", () => {
  it("is empty when nothing changed", () => {
    expect(isEmptyPatch(buildRolePatch(role, unchanged))).toBe(true);
  });

  it("sends only the edited fields", () => {
    expect(buildRolePatch(role, { ...unchanged, name: "Kế toán trưởng" })).toEqual({
      name: "Kế toán trưởng",
    });
    expect(buildRolePatch(role, { ...unchanged, status: "INACTIVE" })).toEqual({
      status: "INACTIVE",
    });
  });

  it("clears an emptied description with null", () => {
    expect(buildRolePatch(role, { ...unchanged, description: "" })).toEqual({ description: null });
    expect(buildRolePatch(role, { ...unchanged, description: undefined })).toEqual({
      description: null,
    });
  });

  it("treats a missing description and an empty box as the same", () => {
    const blank = { ...role, description: null };
    expect(isEmptyPatch(buildRolePatch(blank, { ...unchanged, description: "" }))).toBe(true);
  });

  it("never sends a status change for built-in roles", () => {
    const system = { ...role, isSystem: true };
    expect(buildRolePatch(system, { ...unchanged, status: "INACTIVE" })).toEqual({});
  });
});

describe("isRoleStatusLocked", () => {
  it("locks system roles and ADMIN", () => {
    expect(isRoleStatusLocked({ code: "HR", isSystem: true })).toBe(true);
    expect(isRoleStatusLocked({ code: "ADMIN", isSystem: false })).toBe(true);
    expect(isRoleStatusLocked({ code: "HR", isSystem: false })).toBe(false);
  });
});

describe("deactivatesHolders", () => {
  it("is true only when deactivating a role someone holds", () => {
    expect(deactivatesHolders({ holderCount: 3 }, { status: "INACTIVE" })).toBe(true);
    expect(deactivatesHolders({ holderCount: 0 }, { status: "INACTIVE" })).toBe(false);
    expect(deactivatesHolders({ holderCount: 3 }, { name: "Mới" })).toBe(false);
  });
});

describe("roleUpdateSchema", () => {
  it("accepts null to clear the description", () => {
    expect(roleUpdateSchema.safeParse({ description: null }).success).toBe(true);
  });

  it("rejects an empty or null name", () => {
    expect(roleUpdateSchema.safeParse({ name: "" }).success).toBe(false);
    expect(roleUpdateSchema.safeParse({ name: null }).success).toBe(false);
  });

  it("limits the description to 500 characters", () => {
    expect(roleUpdateSchema.safeParse({ description: "a".repeat(501) }).success).toBe(false);
  });
});
