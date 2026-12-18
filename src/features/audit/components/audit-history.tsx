"use client";

import { History } from "lucide-react";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import type { Paginated } from "@/types/api";
import { AUDIT_PAGE_SIZES, type AuditEntry } from "../types";
import { AuditTimeline, type AuditEntryView } from "./audit-timeline";

type AuditHistoryProps = {
  history: Paginated<AuditEntry>;
  describe: (entry: AuditEntry) => AuditEntryView;
  emptyMessage: string;
  isPending: boolean;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  pageSizes?: readonly number[];
};

/** Timeline of one page of events, or the empty state, with page navigation. */
export function AuditHistory({
  history,
  emptyMessage,
  isPending,
  pageSizes = AUDIT_PAGE_SIZES,
  ...props
}: AuditHistoryProps) {
  return (
    <>
      {history.data.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-6 py-10 text-center">
          <History className="size-6 text-muted-foreground" aria-hidden />
          <p className="text-xs text-muted-foreground">{emptyMessage}</p>
        </div>
      ) : (
        <AuditTimeline entries={history.data} describe={props.describe} />
      )}
      {/* Paging and page size only matter once there is more than the smallest page. */}
      {history.pagination.total > Math.min(...pageSizes) && (
        <DataTablePagination
          pagination={history.pagination}
          pageSizes={pageSizes}
          disabled={isPending}
          className="px-0"
          onPageChange={props.onPageChange}
          onLimitChange={props.onLimitChange}
        />
      )}
    </>
  );
}
