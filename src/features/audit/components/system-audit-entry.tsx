import { Download, History } from "lucide-react";
import { describeOrgAuditEntry } from "@/features/organization/components/org-audit-entry";
import { describeRoleAuditEntry } from "@/features/roles/components/role-audit-entry";
import { describeUserAuditEntry } from "@/features/users/components/user-audit-entry";
import { formatNumber } from "@/lib/utils";
import { auditExportAfterSchema, type AuditEntry } from "../types";
import { auditEntityLabel } from "../types/system";
import { AuditSubjectLine } from "./audit-subject";
import type { AuditEntryView } from "./audit-timeline";

export type SystemAuditContext = {
  permissionLabel: (key: string) => string;
  /** Labels from the API's action catalog; they win over each module's own wording. */
  actionLabels: ReadonlyMap<string, string>;
  /** Company names by id; empty when the viewer cannot read companies. */
  companyNames: ReadonlyMap<string, string>;
};

/** Each module describes its own events; an unknown record type still shows its raw action. */
function describeByEntity(entry: AuditEntry, context: SystemAuditContext): AuditEntryView {
  switch (entry.entity) {
    case "User":
      return describeUserAuditEntry(entry);
    case "Role":
      return describeRoleAuditEntry(entry, context.permissionLabel);
    case "Company":
    case "Branch":
    case "Department":
      return describeOrgAuditEntry(entry);
    case "AuditLog":
      return { title: entry.action, icon: Download, tone: "neutral", detail: exportDetail(entry) };
    default:
      return { title: entry.action, icon: History, tone: "neutral" };
  }
}

/** "763 dòng · Công ty": how much an export took out, and of what. */
function exportDetail(entry: AuditEntry) {
  const parsed = auditExportAfterSchema.safeParse(entry.after);
  if (!parsed.success) return undefined;
  const { rowCount, filter } = parsed.data;
  const scope = filter?.entity ? ` · ${auditEntityLabel(filter.entity)}` : " · Mọi đối tượng";
  return (
    <p className="text-xs text-muted-foreground">
      {formatNumber(rowCount)} dòng{scope}
    </p>
  );
}

/** A row of the tenant-wide log: the module's own view, headed by the record it touched. */
export function describeSystemAuditEntry(
  entry: AuditEntry,
  context: SystemAuditContext,
): AuditEntryView {
  const view = describeByEntity(entry, context);
  const companyName = entry.companyId ? context.companyNames.get(entry.companyId) : undefined;
  return {
    ...view,
    title: context.actionLabels.get(entry.action) ?? view.title,
    detail: (
      <div className="space-y-1.5">
        <AuditSubjectLine entry={entry} companyName={companyName} />
        {view.detail}
      </div>
    ),
  };
}
