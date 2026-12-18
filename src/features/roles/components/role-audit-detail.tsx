"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  AUDIT_CHANGE_ROW_CLASS,
  AuditChangeBox,
  AuditFieldChangeRow,
} from "@/features/audit/components/audit-field-changes";
import type { AuditEntry } from "@/features/audit/types";
import { roleFieldChanges, rolePermissionChange } from "../utils/role-audit";

/** Chips shown per list before "show all", so a large change does not flood the timeline. */
const VISIBLE_CHIPS = 6;

type RoleAuditDetailProps = { entry: AuditEntry; permissionLabel: (key: string) => string };

/** What changed in one role event: the edited fields, or the permissions added and removed. */
export function RoleAuditDetail({ entry, permissionLabel }: RoleAuditDetailProps) {
  const fields = roleFieldChanges(entry);
  const permissions = rolePermissionChange(entry);
  if (fields.length === 0 && !permissions) return null;

  return (
    <AuditChangeBox>
      {fields.map((change) => (
        <AuditFieldChangeRow key={change.field} change={change} />
      ))}
      {permissions && (
        <>
          <PermissionChips kind="added" keys={permissions.added} label={permissionLabel} />
          <PermissionChips kind="removed" keys={permissions.removed} label={permissionLabel} />
        </>
      )}
    </AuditChangeBox>
  );
}

const CHIP_STYLE = {
  added: { sign: "+", title: "Thêm", tone: "success" },
  removed: { sign: "−", title: "Gỡ", tone: "danger" },
} as const;

type PermissionChipsProps = {
  kind: keyof typeof CHIP_STYLE;
  keys: string[];
  label: (key: string) => string;
};

function PermissionChips({ kind, keys, label }: PermissionChipsProps) {
  const [showAll, setShowAll] = useState(false);
  if (keys.length === 0) return null;
  const style = CHIP_STYLE[kind];
  const visible = showAll ? keys : keys.slice(0, VISIBLE_CHIPS);
  const hidden = keys.length - visible.length;

  return (
    <div className={AUDIT_CHANGE_ROW_CLASS}>
      <span className="text-muted-foreground">
        {style.title} {keys.length} quyền
      </span>
      <span className="flex min-w-0 flex-wrap items-center gap-1">
        {visible.map((key) => (
          // Permission names are long: let them wrap instead of overflowing on phones.
          <Badge
            key={key}
            tone={style.tone}
            title={key}
            className="whitespace-normal rounded-md text-left"
          >
            {style.sign} {label(key)}
          </Badge>
        ))}
        {hidden > 0 && (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="rounded px-1 text-[11px] font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            +{hidden} quyền khác
          </button>
        )}
      </span>
    </div>
  );
}
