import { History, Pencil, Plus, ShieldCheck, Trash2, type LucideIcon } from "lucide-react";
import type { AuditEntryView, AuditTone } from "@/features/audit/components/audit-timeline";
import type { AuditEntry } from "@/features/audit/types";
import { ROLE_PERMISSIONS_UPDATE_ACTION, ROLE_UPDATE_ACTION } from "../types";
import { roleAuditActionLabel } from "../utils/role-audit";
import { RoleAuditDetail } from "./role-audit-detail";

const ACTION_STYLE: Record<string, { icon: LucideIcon; tone: AuditTone }> = {
  "role.create": { icon: Plus, tone: "success" },
  [ROLE_UPDATE_ACTION]: { icon: Pencil, tone: "primary" },
  [ROLE_PERMISSIONS_UPDATE_ACTION]: { icon: ShieldCheck, tone: "primary" },
  "role.delete": { icon: Trash2, tone: "danger" },
};
const FALLBACK_STYLE = { icon: History, tone: "neutral" } as const;

/** Role event on a timeline; `permissionLabel` turns permission keys into their names. */
export function describeRoleAuditEntry(
  entry: AuditEntry,
  permissionLabel: (key: string) => string,
): AuditEntryView {
  return {
    title: roleAuditActionLabel(entry.action),
    ...(ACTION_STYLE[entry.action] ?? FALLBACK_STYLE),
    detail: <RoleAuditDetail entry={entry} permissionLabel={permissionLabel} />,
  };
}
