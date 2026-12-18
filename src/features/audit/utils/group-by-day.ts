import { formatDate } from "@/lib/utils";
import type { AuditEntry } from "../types";

export type AuditDay = { key: string; label: string; entries: AuditEntry[] };

const DAY_MS = 24 * 60 * 60 * 1000;

/** "Hôm nay", "Hôm qua", else the date; days are Vietnam calendar days. */
export function auditDayLabel(day: string, now: Date): string {
  if (day === formatDate(now)) return "Hôm nay";
  if (day === formatDate(new Date(now.getTime() - DAY_MS))) return "Hôm qua";
  return day;
}

/** Splits newest-first entries into consecutive day groups, keeping their order. */
export function groupAuditByDay(entries: AuditEntry[], now: Date): AuditDay[] {
  const days: AuditDay[] = [];
  for (const entry of entries) {
    const key = formatDate(entry.createdAt);
    const last = days.at(-1);
    if (last?.key === key) last.entries.push(entry);
    else days.push({ key, label: auditDayLabel(key, now), entries: [entry] });
  }
  return days;
}
