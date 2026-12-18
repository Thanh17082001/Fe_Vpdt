import type { AuditEntry } from "@/features/audit/types";
import { type AuditFieldChange, EMPTY_FIELD_VALUE } from "@/features/audit/utils/field-changes";
import {
  ROLE_AUDIT_ACTION_LABEL,
  ROLE_FIELD_LABEL,
  ROLE_PERMISSIONS_UPDATE_ACTION,
  ROLE_STATUS_LABEL,
  ROLE_UPDATE_ACTION,
  roleFieldsChangeSchema,
  rolePermissionsChangeSchema,
  type RoleFieldsChange,
} from "../types";

export type FieldChange = AuditFieldChange & { field: keyof RoleFieldsChange };
export type PermissionChange = { added: string[]; removed: string[] };

type EntryData = Pick<AuditEntry, "action" | "before" | "after">;

/** Vietnamese label of a role audit action; unknown actions fall back to their code. */
export function roleAuditActionLabel(action: string): string {
  return ROLE_AUDIT_ACTION_LABEL[action] ?? action;
}

/** Keys added and removed by a permission change; `null` for other events or bad data. */
export function rolePermissionChange(entry: EntryData): PermissionChange | null {
  if (entry.action !== ROLE_PERMISSIONS_UPDATE_ACTION) return null;
  const parsed = rolePermissionsChangeSchema.safeParse(entry.after);
  return parsed.success ? parsed.data : null;
}

const FIELD_ORDER: (keyof RoleFieldsChange)[] = ["name", "status", "description"];

function fieldText(field: keyof RoleFieldsChange, change: RoleFieldsChange): string {
  if (field === "status")
    return change.status ? ROLE_STATUS_LABEL[change.status] : EMPTY_FIELD_VALUE;
  return change[field] || EMPTY_FIELD_VALUE;
}

/**
 * "Tên: A → B" rows of an info change. The API puts only changed fields in `after`, so those keys
 * decide which rows appear.
 */
export function roleFieldChanges(entry: EntryData): FieldChange[] {
  if (entry.action !== ROLE_UPDATE_ACTION) return [];
  const after = roleFieldsChangeSchema.safeParse(entry.after);
  if (!after.success) return [];
  const before = roleFieldsChangeSchema.safeParse(entry.before);
  const previous = before.success ? before.data : {};
  return FIELD_ORDER.filter((field) => field in after.data).map((field) => ({
    field,
    label: ROLE_FIELD_LABEL[field],
    from: fieldText(field, previous),
    to: fieldText(field, after.data),
  }));
}
