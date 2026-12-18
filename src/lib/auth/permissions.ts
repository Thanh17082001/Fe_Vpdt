import { type PermissionKey, PERMISSIONS } from "@/lib/constants/permissions";
import { type ResolvedScope, SCOPE_TYPES, type ScopeType } from "@/types/session";

type WithGrants = { grants: Record<string, ResolvedScope> };

/** True when the user holds the permission over any scope. Mirrors the API's guard. */
export function hasPermission(session: WithGrants | null, permission: PermissionKey): boolean {
  return hasAnyScope(session?.grants[permission]);
}

/** True when the scope reaches at least some data (an empty scope grants nothing). */
export function hasAnyScope(scope: ResolvedScope | undefined): boolean {
  if (!scope) return false;
  return (
    scope.all ||
    scope.self ||
    scope.companyIds.length > 0 ||
    scope.branchIds.length > 0 ||
    scope.departmentIds.length > 0
  );
}

/** Audit rows are filed by company only: a branch, department or self scope reaches none. */
function reachesAuditRows(session: WithGrants | null, permission: PermissionKey): boolean {
  const grant = session?.grants[permission];
  return Boolean(grant && (grant.all || grant.companyIds.length > 0));
}

/** True when `Audit.View` can return rows, so the menu and history tabs are worth showing. */
export function canSeeAudit(session: WithGrants | null): boolean {
  return reachesAuditRows(session, PERMISSIONS.Audit.View);
}

/** True when `Audit.Export` can return rows; a narrower scope would download headers only. */
export function canExportAudit(session: WithGrants | null): boolean {
  return reachesAuditRows(session, PERMISSIONS.Audit.Export);
}

/** An org unit as the API's scope check sees it: its company, plus its branch or department. */
export type ScopedUnit = { companyId: string; branchId?: string; departmentId?: string };

/**
 * True when the scope covers the unit, so a change to it may be offered (UI hint only: the API
 * re-checks). `self` is left out on purpose: it only ever lets a user view their own unit.
 */
export function scopeCoversUnit(scope: ResolvedScope | undefined, unit: ScopedUnit): boolean {
  if (!scope) return false;
  if (scope.all || scope.companyIds.includes(unit.companyId)) return true;
  if (unit.branchId && scope.branchIds.includes(unit.branchId)) return true;
  return Boolean(unit.departmentId && scope.departmentIds.includes(unit.departmentId));
}

/**
 * Scope types the user may hand out with a permission they hold (UI hint only: the API
 * re-checks). Tenant-wide holders may grant everything; others stay inside their units.
 */
export function grantableScopeTypes(scope: ResolvedScope | undefined): ScopeType[] {
  if (!scope) return [];
  if (scope.all) return [...SCOPE_TYPES];
  const types = new Set<ScopeType>(["SELF"]);
  if (scope.companyIds.length) {
    for (const type of ["COMPANY", "BRANCH", "DEPARTMENT", "DEPARTMENT_TREE"] as const)
      types.add(type);
  }
  if (scope.branchIds.length) types.add("BRANCH");
  if (scope.departmentIds.length) {
    types.add("DEPARTMENT");
    types.add("DEPARTMENT_TREE");
  }
  return SCOPE_TYPES.filter((type) => types.has(type));
}
