import { describe, expect, it } from "vitest";
import {
  roleAuditActionLabel,
  roleFieldChanges,
  rolePermissionChange,
} from "@/features/roles/utils/role-audit";

describe("roleAuditActionLabel", () => {
  it("labels known actions and falls back to the code", () => {
    expect(roleAuditActionLabel("role.permissions.update")).toBe("Cập nhật quyền");
    expect(roleAuditActionLabel("role.archive")).toBe("role.archive");
  });
});

describe("rolePermissionChange", () => {
  it("reads the added and removed keys", () => {
    const entry = {
      action: "role.permissions.update",
      after: { added: ["Payroll.View"], removed: ["User.Delete"] },
    };
    expect(rolePermissionChange(entry)).toEqual({
      added: ["Payroll.View"],
      removed: ["User.Delete"],
    });
  });

  it("is null for other actions or unexpected data", () => {
    expect(rolePermissionChange({ action: "role.update", after: { added: [], removed: [] } })).toBe(
      null,
    );
    expect(rolePermissionChange({ action: "role.permissions.update", after: { keys: [] } })).toBe(
      null,
    );
  });
});

describe("roleFieldChanges", () => {
  it("lists only the fields present in after, with readable values", () => {
    const entry = {
      action: "role.update",
      before: { name: "Kế toán", status: "ACTIVE" },
      after: { name: "Kế toán trưởng", status: "INACTIVE" },
    };
    expect(roleFieldChanges(entry)).toEqual([
      { field: "name", label: "Tên", from: "Kế toán", to: "Kế toán trưởng" },
      { field: "status", label: "Trạng thái", from: "Đang dùng", to: "Ngừng dùng" },
    ]);
  });

  it("shows a cleared description as empty", () => {
    const entry = {
      action: "role.update",
      before: { description: "Sổ sách" },
      after: { description: null },
    };
    expect(roleFieldChanges(entry)).toEqual([
      { field: "description", label: "Mô tả", from: "Sổ sách", to: "(trống)" },
    ]);
  });

  it("is empty for other actions or unexpected data", () => {
    expect(roleFieldChanges({ action: "role.create", after: { name: "A" } })).toEqual([]);
    expect(roleFieldChanges({ action: "role.update", after: { status: "ARCHIVED" } })).toEqual([]);
  });
});
