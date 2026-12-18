"use client";

import { AuditHistory } from "@/features/audit/components/audit-history";
import { useAuditPages } from "@/features/audit/hooks/use-audit-pages";
import { FIRST_AUDIT_PAGE, type AuditEntry } from "@/features/audit/types";
import type { Paginated } from "@/types/api";
import { loadRoleHistoryAction } from "../actions/role-actions";
import type { PermissionGroup } from "../types";
import { usePermissionLabel } from "../hooks/use-permission-label";
import { describeRoleAuditEntry } from "./role-audit-entry";

type RoleHistoryPanelProps = {
  roleId: string;
  /** `FIRST_AUDIT_PAGE`, loaded with the page. */
  initial: Paginated<AuditEntry>;
  /** Catalog used to show permission names instead of raw keys. */
  groups: PermissionGroup[];
};

/** Who changed the role's info or permissions, and what exactly changed. */
export function RoleHistoryPanel({ roleId, initial, groups }: RoleHistoryPanelProps) {
  const { query, history, isPending, load } = useAuditPages(FIRST_AUDIT_PAGE, initial, (next) =>
    loadRoleHistoryAction(roleId, next),
  );
  const permissionLabel = usePermissionLabel(groups);

  return (
    <div className="space-y-5">
      <AuditHistory
        history={history}
        describe={(entry) => describeRoleAuditEntry(entry, permissionLabel)}
        emptyMessage="Chưa có thay đổi nào được ghi nhận trên vai trò này."
        isPending={isPending}
        onPageChange={(page) => load({ ...query, page })}
        onLimitChange={(limit) => load({ ...query, limit, page: 1 })}
      />
    </div>
  );
}
