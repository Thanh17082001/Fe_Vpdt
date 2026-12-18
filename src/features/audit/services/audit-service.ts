import "server-only";

import { z } from "zod";
import { apiFetch, apiFetchTextFile } from "@/lib/api/api-client";
import { paginatedSchema, type Paginated } from "@/types/api";
import {
  auditActionSchema,
  auditEntrySchema,
  type AuditAction,
  type AuditEntry,
  type AuditLogQuery,
} from "../types";

const actionCatalogSchema = z.object({ data: z.array(auditActionSchema) });

export type AuditExportQuery = Omit<AuditLogQuery, "page" | "limit">;

export const AuditService = {
  /** Events newest first: of one record (`entity` + `entityId`) or tenant-wide. */
  async list(query: AuditLogQuery): Promise<Paginated<AuditEntry>> {
    const res = await apiFetch("/audit-logs", { query });
    return paginatedSchema(auditEntrySchema).parse(res);
  },

  /** Every action the API writes, with its Vietnamese label. */
  async listActions(): Promise<AuditAction[]> {
    const res = await apiFetch("/audit-logs/actions");
    return actionCatalogSchema.parse(res).data;
  },

  /** CSV of every row matching the filters (the API refuses more than 10 000 with a 422). */
  exportCsv(query: AuditExportQuery) {
    return apiFetchTextFile("/audit-logs/export", { query, fallbackName: "nhat-ky.csv" });
  },
};
