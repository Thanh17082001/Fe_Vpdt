import { ArrowRight } from "lucide-react";
import type { AuditFieldChange } from "../utils/field-changes";

/** Label column then value column; stacked on phones. Shared by every row of a change box. */
export const AUDIT_CHANGE_ROW_CLASS = "grid gap-1.5 px-3 py-2 sm:grid-cols-[88px_1fr] sm:gap-3";

/** Bordered box that holds the rows of one event's change. */
export function AuditChangeBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="divide-y divide-border rounded-lg border border-border bg-muted/40 text-xs">
      {children}
    </div>
  );
}

export function AuditFieldChangeRow({ change }: { change: AuditFieldChange }) {
  return (
    <div className={AUDIT_CHANGE_ROW_CLASS}>
      <span className="text-muted-foreground">{change.label}</span>
      <span className="flex min-w-0 flex-wrap items-center gap-1.5">
        <span className="break-words text-muted-foreground line-through decoration-muted-foreground/50">
          {change.from}
        </span>
        <ArrowRight className="size-3 shrink-0 text-muted-foreground" aria-label="thành" />
        <span className="break-words font-medium">{change.to}</span>
      </span>
    </div>
  );
}

/** The change box of a plain update, or nothing when no shown field changed. */
export function AuditFieldChanges({ changes }: { changes: AuditFieldChange[] }) {
  if (changes.length === 0) return null;
  return (
    <AuditChangeBox>
      {changes.map((change) => (
        <AuditFieldChangeRow key={change.field} change={change} />
      ))}
    </AuditChangeBox>
  );
}
