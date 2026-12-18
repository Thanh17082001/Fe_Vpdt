import { z } from "zod";
import type { AuditEntry } from "../types";

/** One "label: from → to" row of an update event. */
export type AuditFieldChange = { field: string; label: string; from: string; to: string };

/** Shown for a field that was blank before or after the change. */
export const EMPTY_FIELD_VALUE = "(trống)";

const recordSchema = z.record(z.string(), z.unknown());

type ValueLabels = Record<string, Record<string, string>>;

function valueText(field: string, value: unknown, valueLabels: ValueLabels): string {
  if (typeof value === "string" && value) return valueLabels[field]?.[value] ?? value;
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return value ? "Có" : "Không";
  return EMPTY_FIELD_VALUE;
}

/**
 * Rows of an update event. Update rows carry only the changed fields in `after`, so those keys
 * decide which rows appear; `labels` sets their order and hides fields not worth showing (ids).
 * `valueLabels` turns codes into words, e.g. `{ status: { ACTIVE: "Đang dùng" } }`.
 */
export function auditFieldChanges(
  entry: Pick<AuditEntry, "before" | "after">,
  labels: Record<string, string>,
  valueLabels: ValueLabels = {},
): AuditFieldChange[] {
  const after = recordSchema.safeParse(entry.after);
  if (!after.success) return [];
  const before = recordSchema.safeParse(entry.before);
  const previous = before.success ? before.data : {};
  return Object.entries(labels)
    .filter(([field]) => field in after.data)
    .map(([field, label]) => ({
      field,
      label,
      from: valueText(field, previous[field], valueLabels),
      to: valueText(field, after.data[field], valueLabels),
    }));
}
