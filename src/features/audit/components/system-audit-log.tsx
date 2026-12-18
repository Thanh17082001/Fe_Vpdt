"use client";

import { useMemo } from "react";
import { useTableUrlState } from "@/components/data-table/use-table-url-state";
import { Card } from "@/components/ui/card";
import type { ComboboxOption } from "@/components/ui/combobox";
import { usePermissionLabel } from "@/features/roles/hooks/use-permission-label";
import type { PermissionGroup } from "@/features/roles/types";
import type { Paginated } from "@/types/api";
import type { AuditAction, AuditEntry } from "../types";
import { SYSTEM_AUDIT_PAGE_SIZES, type SystemAuditQuery } from "../types/system";
import { auditFilterOf, hasAuditFilter } from "../utils/system-query";
import { AuditHistory } from "./audit-history";
import { describeSystemAuditEntry } from "./system-audit-entry";
import { SystemAuditFilters } from "./system-audit-filters";
import { SystemAuditSearchBar } from "./system-audit-search-bar";

type SystemAuditLogProps = {
  history: Paginated<AuditEntry>;
  query: SystemAuditQuery;
  /** The API's action catalog: filter choices and row titles. */
  actions: AuditAction[];
  /** Companies the viewer may read: the company filter and the company shown on each row. */
  companies: { id: string; name: string }[];
  actor: ComboboxOption | null;
  canPickActor: boolean;
  canExport: boolean;
  /** Permission catalog, to name the keys in role permission changes. */
  permissionGroups: PermissionGroup[];
};

/** Tenant-wide log. Filters and page live in the URL, so a view can be refreshed or shared. */
export function SystemAuditLog({
  history,
  query,
  actions,
  companies,
  ...props
}: SystemAuditLogProps) {
  const url = useTableUrlState();
  const permissionLabel = usePermissionLabel(props.permissionGroups);
  const context = useMemo(
    () => ({
      permissionLabel,
      actionLabels: new Map(actions.map((item) => [item.action, item.label])),
      companyNames: new Map(companies.map((company) => [company.id, company.name])),
    }),
    [permissionLabel, actions, companies],
  );

  return (
    <Card className="space-y-4 p-4 sm:p-6">
      <SystemAuditSearchBar
        filter={auditFilterOf(query)}
        canExport={props.canExport}
        disabled={url.isPending}
        onSearch={(search) => url.setParams({ search })}
      />
      <SystemAuditFilters
        query={query}
        actions={actions}
        companies={companies}
        actor={props.actor}
        canPickActor={props.canPickActor}
        disabled={url.isPending}
        onChange={url.setParams}
      />
      <div aria-busy={url.isPending} className={url.isPending ? "opacity-60" : undefined}>
        <AuditHistory
          history={history}
          describe={(entry) => describeSystemAuditEntry(entry, context)}
          emptyMessage={
            hasAuditFilter(query)
              ? "Không có sự kiện nào khớp bộ lọc."
              : "Chưa có sự kiện nào được ghi nhận."
          }
          isPending={url.isPending}
          pageSizes={SYSTEM_AUDIT_PAGE_SIZES}
          onPageChange={(page) => url.setParams({ page })}
          onLimitChange={(limit) => url.setParams({ limit })}
        />
      </div>
    </Card>
  );
}
