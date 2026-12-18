import {
  History,
  KeyRound,
  Lock,
  LockOpen,
  LogIn,
  LogOut,
  MonitorX,
  Pencil,
  ShieldAlert,
  ShieldMinus,
  ShieldPlus,
  TriangleAlert,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { AuditFieldChanges } from "@/features/audit/components/audit-field-changes";
import type { AuditEntryView, AuditTone } from "@/features/audit/components/audit-timeline";
import type { AuditEntry } from "@/features/audit/types";
import { auditFieldChanges } from "@/features/audit/utils/field-changes";
import { USER_AUDIT_FIELD_LABEL, USER_STATUS_LABEL, USER_UPDATE_ACTION } from "../types";
import {
  assignedRoleName,
  auditEntryDetail,
  isWarningAuditAction,
  userAuditActionLabel,
} from "../utils/audit-label";

const ACTION_STYLE: Record<string, { icon: LucideIcon; tone: AuditTone }> = {
  "user.create": { icon: UserPlus, tone: "success" },
  "user.update": { icon: Pencil, tone: "primary" },
  "user.lock": { icon: Lock, tone: "danger" },
  "user.unlock": { icon: LockOpen, tone: "success" },
  "user.reset-password": { icon: KeyRound, tone: "warning" },
  "user-session.revoke": { icon: MonitorX, tone: "neutral" },
  "role-assignment.create": { icon: ShieldPlus, tone: "success" },
  "role-assignment.revoke": { icon: ShieldMinus, tone: "danger" },
  "auth.login": { icon: LogIn, tone: "primary" },
  "auth.login-failed": { icon: ShieldAlert, tone: "warning" },
  "auth.logout": { icon: LogOut, tone: "neutral" },
  "auth.change-password": { icon: KeyRound, tone: "primary" },
  "auth.refresh-reuse": { icon: TriangleAlert, tone: "warning" },
};
const FALLBACK_STYLE = { icon: History, tone: "neutral" } as const;

/**
 * Account event on the timeline: failed sign-ins carry their reason in amber, edits list the
 * changed fields, and assignments name the role.
 */
export function describeUserAuditEntry(entry: AuditEntry): AuditEntryView {
  const style = ACTION_STYLE[entry.action] ?? FALLBACK_STYLE;
  return {
    title: userAuditActionLabel(entry.action),
    icon: style.icon,
    tone: isWarningAuditAction(entry.action) ? "warning" : style.tone,
    detail: <UserAuditDetail entry={entry} />,
  };
}

function UserAuditDetail({ entry }: { entry: AuditEntry }) {
  const warning = auditEntryDetail(entry);
  if (warning)
    return (
      <p className="rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-800 dark:text-amber-300">
        {warning}
      </p>
    );
  const roleName = assignedRoleName(entry);
  if (roleName)
    return (
      <p className="text-xs text-muted-foreground">
        Vai trò: <span className="font-medium text-foreground">{roleName}</span>
      </p>
    );
  if (entry.action !== USER_UPDATE_ACTION) return null;
  return (
    <AuditFieldChanges
      changes={auditFieldChanges(entry, USER_AUDIT_FIELD_LABEL, { status: USER_STATUS_LABEL })}
    />
  );
}
