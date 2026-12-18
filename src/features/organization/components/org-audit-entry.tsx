import { FolderTree, History, Pencil, Plus, Trash2, type LucideIcon } from "lucide-react";
import { AuditFieldChanges } from "@/features/audit/components/audit-field-changes";
import type { AuditEntryView, AuditTone } from "@/features/audit/components/audit-timeline";
import type { AuditEntry } from "@/features/audit/types";
import { auditFieldChanges } from "@/features/audit/utils/field-changes";
import { RECORD_STATUS_LABEL } from "../types";
import { ORG_AUDIT_ACTION_LABEL, ORG_FIELD_LABEL } from "../types/audit";

/** Company, branch and department events share their verbs, so style by what follows the dot. */
const VERB_STYLE: Record<string, { icon: LucideIcon; tone: AuditTone }> = {
  create: { icon: Plus, tone: "success" },
  update: { icon: Pencil, tone: "primary" },
  delete: { icon: Trash2, tone: "danger" },
  move: { icon: FolderTree, tone: "primary" },
};
const FALLBACK_STYLE = { icon: History, tone: "neutral" } as const;

/** Org unit event on a timeline; an update lists the fields that changed. */
export function describeOrgAuditEntry(entry: AuditEntry): AuditEntryView {
  const verb = entry.action.split(".").at(-1) ?? "";
  const changes =
    verb === "update"
      ? auditFieldChanges(entry, ORG_FIELD_LABEL, { status: RECORD_STATUS_LABEL })
      : [];
  return {
    title: ORG_AUDIT_ACTION_LABEL[entry.action] ?? entry.action,
    ...(VERB_STYLE[verb] ?? FALLBACK_STYLE),
    detail: <AuditFieldChanges changes={changes} />,
  };
}
