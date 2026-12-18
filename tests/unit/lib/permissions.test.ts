import { describe, expect, it } from "vitest";
import {
  canExportAudit,
  canSeeAudit,
  grantableScopeTypes,
  hasAnyScope,
  hasPermission,
  scopeCoversUnit,
} from "@/lib/auth/permissions";
import { PERMISSIONS } from "@/lib/constants/permissions";
import type { ResolvedScope } from "@/types/session";

const none: ResolvedScope = {
  all: false,
  self: false,
  companyIds: [],
  branchIds: [],
  departmentIds: [],
};

describe("hasAnyScope", () => {
  it("is false for a missing or empty scope", () => {
    expect(hasAnyScope(undefined)).toBe(false);
    expect(hasAnyScope(none)).toBe(false);
  });

  it("is true as soon as any range is present", () => {
    expect(hasAnyScope({ ...none, all: true })).toBe(true);
    expect(hasAnyScope({ ...none, self: true })).toBe(true);
    expect(hasAnyScope({ ...none, companyIds: ["c1"] })).toBe(true);
    expect(hasAnyScope({ ...none, branchIds: ["b1"] })).toBe(true);
    expect(hasAnyScope({ ...none, departmentIds: ["d1"] })).toBe(true);
  });
});

describe("hasPermission", () => {
  it("denies without a session or without the key", () => {
    expect(hasPermission(null, PERMISSIONS.User.View)).toBe(false);
    expect(hasPermission({ grants: {} }, PERMISSIONS.User.View)).toBe(false);
  });

  it("allows when the key carries a non-empty scope", () => {
    const session = { grants: { [PERMISSIONS.User.View]: { ...none, departmentIds: ["d1"] } } };
    expect(hasPermission(session, PERMISSIONS.User.View)).toBe(true);
    expect(hasPermission(session, PERMISSIONS.User.Lock)).toBe(false);
  });
});

describe("scopeCoversUnit", () => {
  const unit = { companyId: "c1", branchId: "b1", departmentId: "d1" };

  it("is false without the grant, and for a self-only grant", () => {
    expect(scopeCoversUnit(undefined, unit)).toBe(false);
    expect(scopeCoversUnit({ ...none, self: true }, unit)).toBe(false);
  });

  it("covers every unit for tenant-wide holders", () => {
    expect(scopeCoversUnit({ ...none, all: true }, unit)).toBe(true);
  });

  it("covers a unit through its company, branch or department", () => {
    expect(scopeCoversUnit({ ...none, companyIds: ["c1"] }, unit)).toBe(true);
    expect(scopeCoversUnit({ ...none, branchIds: ["b1"] }, unit)).toBe(true);
    expect(scopeCoversUnit({ ...none, departmentIds: ["d1"] }, unit)).toBe(true);
  });

  it("does not cover units outside the granted ones", () => {
    expect(scopeCoversUnit({ ...none, companyIds: ["c2"] }, unit)).toBe(false);
    expect(scopeCoversUnit({ ...none, branchIds: ["b1"] }, { companyId: "c1" })).toBe(false);
  });
});

describe("grantableScopeTypes", () => {
  it("offers nothing without the grant", () => {
    expect(grantableScopeTypes(undefined)).toEqual([]);
  });

  it("offers every scope type to tenant-wide holders", () => {
    expect(grantableScopeTypes({ ...none, all: true })).toEqual([
      "TENANT",
      "COMPANY",
      "BRANCH",
      "DEPARTMENT",
      "DEPARTMENT_TREE",
      "SELF",
    ]);
  });

  it("keeps company holders inside their company, never tenant-wide", () => {
    expect(grantableScopeTypes({ ...none, companyIds: ["c1"] })).toEqual([
      "COMPANY",
      "BRANCH",
      "DEPARTMENT",
      "DEPARTMENT_TREE",
      "SELF",
    ]);
  });

  it("keeps department holders to department scopes and self", () => {
    expect(grantableScopeTypes({ ...none, departmentIds: ["d1"] })).toEqual([
      "DEPARTMENT",
      "DEPARTMENT_TREE",
      "SELF",
    ]);
  });
});

describe("canSeeAudit", () => {
  const withAudit = (scope: ResolvedScope) => ({ grants: { [PERMISSIONS.Audit.View]: scope } });

  it("needs the tenant or at least one company", () => {
    expect(canSeeAudit(withAudit({ ...none, all: true }))).toBe(true);
    expect(canSeeAudit(withAudit({ ...none, companyIds: ["c1"] }))).toBe(true);
  });

  it("is false for branch, department or self scopes, which the API answers with no rows", () => {
    expect(canSeeAudit(withAudit({ ...none, branchIds: ["b1"] }))).toBe(false);
    expect(canSeeAudit(withAudit({ ...none, departmentIds: ["d1"], self: true }))).toBe(false);
  });

  it("is false without the permission or the session", () => {
    expect(canSeeAudit({ grants: {} })).toBe(false);
    expect(canSeeAudit(null)).toBe(false);
  });
});

describe("canExportAudit", () => {
  const withExport = (scope: ResolvedScope) => ({
    grants: { [PERMISSIONS.Audit.Export]: scope },
  });

  it("needs the tenant or at least one company", () => {
    expect(canExportAudit(withExport({ ...none, all: true }))).toBe(true);
    expect(canExportAudit(withExport({ ...none, companyIds: ["c1"] }))).toBe(true);
  });

  it("is false for narrower scopes, which would export headers only", () => {
    expect(canExportAudit(withExport({ ...none, branchIds: ["b1"] }))).toBe(false);
  });

  it("does not follow from viewing the log", () => {
    expect(canExportAudit({ grants: { [PERMISSIONS.Audit.View]: { ...none, all: true } } })).toBe(
      false,
    );
  });
});
