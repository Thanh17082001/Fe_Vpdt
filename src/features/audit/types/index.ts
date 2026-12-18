import { z } from "zod";

/** Kinds of records the API writes audit rows for (`entity` filter of `GET /audit-logs`). */
export const AUDIT_ENTITIES = ["User", "Role", "Company", "Branch", "Department"] as const;
export type AuditEntity = (typeof AUDIT_ENTITIES)[number];

export const auditEntrySchema = z.object({
  id: z.string(),
  action: z.string(),
  entity: z.string(),
  entityId: z.string(),
  /** Record's name when the row was written (`Name (CODE)`, or an email); `null` if unknown. */
  entityLabel: z.string().nullable().optional(),
  /** Company the row is filed under; `null` for tenant-level events (e.g. a shared role). */
  companyId: z.string().nullable().optional(),
  createdAt: z.string(),
  ip: z.string().nullable(),
  /** States before and after the event; their shape depends on `action`, so parsed per action. */
  before: z.unknown().optional(),
  after: z.unknown().optional(),
  actor: z
    .object({
      id: z.string(),
      email: z.string(),
      employee: z.object({ fullName: z.string() }).nullable(),
    })
    .nullable(),
});
export type AuditEntry = z.infer<typeof auditEntrySchema>;

export const AUDIT_PAGE_SIZES: readonly number[] = [5, 10, 20];
const MAX_AUDIT_PAGE_SIZE = 20;

export const auditPageSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(MAX_AUDIT_PAGE_SIZE),
});
export type AuditPage = z.infer<typeof auditPageSchema>;
export const FIRST_AUDIT_PAGE: AuditPage = { page: 1, limit: 5 };

/** Days picked in a date input (`yyyy-mm-dd`, Vietnam calendar); a missing day means no bound. */
export const auditDayRangeSchema = z.object({
  from: z.iso.date("Ngày không hợp lệ").optional(),
  to: z.iso.date("Ngày không hợp lệ").optional(),
});
export type AuditDayRange = z.infer<typeof auditDayRangeSchema>;

/** `yyyy-mm-dd` strings compare correctly as text, so an empty or ordered range is valid. */
export const isOrderedRange = ({ from, to }: AuditDayRange) => !from || !to || from <= to;
export const RANGE_ORDER_MESSAGE = "Ngày bắt đầu phải trước hoặc bằng ngày kết thúc";

export type AuditLogQuery = AuditPage & {
  entity?: AuditEntity;
  entityId?: string;
  actorId?: string;
  companyId?: string;
  /** Part of the record's name, case-insensitive. */
  search?: string;
  /** Prefix match, e.g. `auth.` for every sign-in event. */
  action?: string;
  /** ISO 8601 instants, both inclusive. */
  from?: string;
  to?: string;
};

/** Shown as the actor when the event had no signed-in user (e.g. a scheduled job). */
export const SYSTEM_ACTOR = "Hệ thống";

/** `GET /audit-logs/actions`: every action the API writes, with its Vietnamese label. */
export const auditActionSchema = z.object({ action: z.string(), label: z.string() });
export type AuditAction = z.infer<typeof auditActionSchema>;

/** `after` of an `audit.export` row: the filters used and how many rows went out. */
export const auditExportAfterSchema = z.object({
  rowCount: z.number(),
  filter: z.object({ entity: z.string().optional() }).optional(),
});
