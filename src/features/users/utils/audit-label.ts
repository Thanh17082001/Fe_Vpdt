import type { AuditEntry } from "@/features/audit/types";
import {
  assignmentAuditSchema,
  LOGIN_FAILED_ACTION,
  ROLE_ASSIGNMENT_ACTION_PREFIX,
  LOGIN_FAILURE_REASON_LABEL,
  loginFailedAfterSchema,
  USER_AUDIT_ACTION_LABEL,
  WARNING_AUDIT_ACTIONS,
} from "../types";

/** Vietnamese label of an audit action; unknown actions fall back to their code. */
export function userAuditActionLabel(action: string): string {
  return USER_AUDIT_ACTION_LABEL[action] ?? action;
}

export function isWarningAuditAction(action: string): boolean {
  return WARNING_AUDIT_ACTIONS.includes(action);
}

/**
 * Extra line under the label, e.g. "Sai mật khẩu (lần thứ 3) · Tài khoản bị khoá tạm" for a
 * failed login. `null` when the event has nothing more to say.
 */
export function auditEntryDetail(entry: Pick<AuditEntry, "action" | "after">): string | null {
  if (entry.action !== LOGIN_FAILED_ACTION) return null;
  const parsed = loginFailedAfterSchema.safeParse(entry.after);
  if (!parsed.success) return null;

  const { reason, attempts, isLocked } = parsed.data;
  const reasonLabel = LOGIN_FAILURE_REASON_LABEL[reason];
  const reasonText = attempts === undefined ? reasonLabel : `${reasonLabel} (lần thứ ${attempts})`;
  return isLocked ? `${reasonText} · Tài khoản bị khoá tạm` : reasonText;
}

/** Role given or taken back by an assignment event; `null` for other events or bad data. */
export function assignedRoleName(entry: Pick<AuditEntry, "action" | "before" | "after">) {
  if (!entry.action.startsWith(ROLE_ASSIGNMENT_ACTION_PREFIX)) return null;
  const parsed = assignmentAuditSchema.safeParse(entry.after ?? entry.before);
  return parsed.success ? parsed.data.role.name : null;
}
