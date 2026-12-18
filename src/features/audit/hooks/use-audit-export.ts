"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { downloadCsv } from "@/components/data-table/export-csv";
import { exportAuditLogsAction } from "../actions/audit-actions";
import type { AuditFilter } from "../types/system";

/** Downloads the log rows matching `filter` as CSV; the API's message is shown on failure. */
export function useAuditExport(filter: AuditFilter) {
  const [isExporting, startTransition] = useTransition();

  const exportCsv = () =>
    startTransition(async () => {
      const result = await exportAuditLogsAction(filter);
      if (!result.success || !result.data) return void toast.error(result.message);
      downloadCsv(result.data.filename, result.data.content);
      toast.success("Đã xuất nhật ký");
    });

  return { exportCsv, isExporting };
}
