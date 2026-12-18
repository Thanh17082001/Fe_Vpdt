import { describe, expect, it } from "vitest";
import type { OrgUnits } from "@/features/users/utils/scope";
import {
  anchorOptions,
  assignmentScopeLabel,
  resolvedScopeLabel,
  withDescendants,
} from "@/features/users/utils/scope";
import type { ResolvedScope } from "@/types/session";

const hn = { id: "c-hn", code: "HN", name: "FLUX Hà Nội" };
const hcm = { id: "c-hcm", code: "HCM", name: "FLUX Miền Nam" };
const dept = (id: string, name: string, parentId: string | null, company = hn) => ({
  id,
  code: id.toUpperCase(),
  name,
  parentId,
  company,
});
const units: OrgUnits = {
  companies: [hn, hcm],
  branches: [
    { id: "b-hn", code: "B1", name: "Chi nhánh Hà Nội", company: hn },
    { id: "b-hcm", code: "B2", name: "Chi nhánh Sài Gòn", company: hcm },
  ],
  departments: [
    dept("it", "CNTT", null),
    dept("it-dev", "Phát triển", "it"),
    dept("it-dev-web", "Web", "it-dev"),
    dept("hr", "Nhân sự", null),
    dept("sales-hcm", "Kinh doanh", null, hcm),
  ],
};
const none: ResolvedScope = {
  all: false,
  self: false,
  companyIds: [],
  branchIds: [],
  departmentIds: [],
};
const values = (options: { value: string }[]) => options.map((option) => option.value);

describe("assignmentScopeLabel", () => {
  it("names the anchor unit when there is one", () => {
    const assignment = {
      scopeType: "COMPANY" as const,
      company: hn,
      branch: null,
      department: null,
    };
    expect(assignmentScopeLabel(assignment)).toBe("Công ty · FLUX Hà Nội");
  });

  it("shows the bare type for scopes without a unit", () => {
    expect(
      assignmentScopeLabel({ scopeType: "SELF", company: null, branch: null, department: null }),
    ).toBe("Bản thân");
  });
});

describe("resolvedScopeLabel", () => {
  it("says tenant-wide for all", () => {
    expect(resolvedScopeLabel({ ...none, all: true }, units)).toBe("Toàn tập đoàn");
  });

  it("lists unit names, then self; unknown ids fall back to the id", () => {
    const scope = { ...none, self: true, companyIds: ["c-hcm"], departmentIds: ["it", "gone"] };
    expect(resolvedScopeLabel(scope, units)).toBe("FLUX Miền Nam, CNTT, gone, Bản thân");
  });
});

describe("withDescendants", () => {
  it("adds every level below the roots", () => {
    expect([...withDescendants(["it"], units.departments)].sort()).toEqual([
      "it",
      "it-dev",
      "it-dev-web",
    ]);
  });
});

describe("anchorOptions", () => {
  it("offers every unit to tenant-wide holders", () => {
    expect(values(anchorOptions("COMPANY", units, { ...none, all: true }))).toEqual([
      "c-hn",
      "c-hcm",
    ]);
  });

  it("limits company holders to their company's units", () => {
    const grant = { ...none, companyIds: ["c-hcm"] };
    expect(values(anchorOptions("COMPANY", units, grant))).toEqual(["c-hcm"]);
    expect(values(anchorOptions("BRANCH", units, grant))).toEqual(["b-hcm"]);
    expect(values(anchorOptions("DEPARTMENT", units, grant))).toEqual(["sales-hcm"]);
  });

  it("limits department-tree holders to their subtree", () => {
    const grant = { ...none, departmentIds: ["it-dev"] };
    expect(values(anchorOptions("DEPARTMENT_TREE", units, grant))).toEqual([
      "it-dev",
      "it-dev-web",
    ]);
    expect(anchorOptions("COMPANY", units, grant)).toEqual([]);
  });

  it("has no anchors for tenant and self scopes", () => {
    expect(anchorOptions("TENANT", units, { ...none, all: true })).toEqual([]);
    expect(anchorOptions("SELF", units, { ...none, all: true })).toEqual([]);
  });
});
