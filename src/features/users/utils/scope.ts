import type { Branch, Company, Department } from "@/features/organization/types";
import { type ResolvedScope, SCOPE_TYPE_LABEL, type ScopeType } from "@/types/session";
import type { UserAssignment } from "../types";

export type OrgUnits = { companies: Company[]; branches: Branch[]; departments: Department[] };
export type AnchorOption = { value: string; label: string; hint?: string };

/** "Công ty · Chi nhánh Miền Nam", or just "Bản thân" for scopes without an anchor unit. */
export function assignmentScopeLabel(
  assignment: Pick<UserAssignment, "scopeType" | "company" | "branch" | "department">,
) {
  const unit = assignment.company ?? assignment.branch ?? assignment.department;
  const type = SCOPE_TYPE_LABEL[assignment.scopeType];
  return unit ? `${type} · ${unit.name}` : type;
}

/** Plain-language data range of one effective permission, e.g. "Công ty ABC, Bản thân". */
export function resolvedScopeLabel(scope: ResolvedScope, units: OrgUnits): string {
  if (scope.all) return SCOPE_TYPE_LABEL.TENANT;
  const nameOf = (list: { id: string; name: string }[], id: string) =>
    list.find((u) => u.id === id)?.name ?? id;
  const parts = [
    ...scope.companyIds.map((id) => nameOf(units.companies, id)),
    ...scope.branchIds.map((id) => nameOf(units.branches, id)),
    ...scope.departmentIds.map((id) => nameOf(units.departments, id)),
  ];
  if (scope.self) parts.push(SCOPE_TYPE_LABEL.SELF);
  return parts.join(", ");
}

/** The given departments plus every department below them. */
export function withDescendants(
  rootIds: readonly string[],
  departments: Department[],
): Set<string> {
  const result = new Set(rootIds);
  let grew = true;
  while (grew) {
    grew = false;
    for (const department of departments) {
      if (department.parentId && result.has(department.parentId) && !result.has(department.id)) {
        result.add(department.id);
        grew = true;
      }
    }
  }
  return result;
}

/**
 * Units the current user may anchor a new assignment to (UI hint only: the API re-checks).
 * Tenant-wide holders see everything; others only units inside their own `User.AssignRole` scope.
 */
export function anchorOptions(
  scopeType: ScopeType,
  units: OrgUnits,
  grant: ResolvedScope | undefined,
): AnchorOption[] {
  const all = grant?.all ?? false;
  const companyIds = new Set(grant?.companyIds);
  const departmentIds = withDescendants(grant?.departmentIds ?? [], units.departments);

  if (scopeType === "COMPANY") {
    return units.companies
      .filter((company) => all || companyIds.has(company.id))
      .map((company) => ({ value: company.id, label: company.name, hint: company.code }));
  }
  if (scopeType === "BRANCH") {
    return units.branches
      .filter(
        (branch) =>
          all || companyIds.has(branch.company.id) || grant?.branchIds.includes(branch.id),
      )
      .map((branch) => ({ value: branch.id, label: branch.name, hint: branch.company.code }));
  }
  if (scopeType === "DEPARTMENT" || scopeType === "DEPARTMENT_TREE") {
    return units.departments
      .filter(
        (department) =>
          all || companyIds.has(department.company.id) || departmentIds.has(department.id),
      )
      .map((department) => ({
        value: department.id,
        label: department.name,
        hint: department.company.code,
      }));
  }
  return [];
}
