"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AuditDayRangeFilter } from "@/features/audit/components/audit-day-range";
import { AuditHistory } from "@/features/audit/components/audit-history";
import { useAuditPages } from "@/features/audit/hooks/use-audit-pages";
import type { AuditEntry } from "@/features/audit/types";
import type { Paginated } from "@/types/api";
import { loadUserHistoryAction } from "../actions/user-actions";
import {
  FIRST_HISTORY_PAGE,
  HISTORY_FILTER_LABEL,
  HISTORY_FILTERS,
  isHistoryFilter,
  type HistoryFilter,
} from "../types";
import { describeUserAuditEntry } from "./user-audit-entry";

const EMPTY_MESSAGE: Record<HistoryFilter, string> = {
  all: "Chưa có thao tác nào được ghi nhận trên tài khoản này.",
  auth: "Chưa có sự kiện đăng nhập nào.",
};
const EMPTY_IN_RANGE = "Không có sự kiện nào trong khoảng ngày đã chọn.";

type UserHistoryPanelProps = {
  userId: string;
  /** `FIRST_HISTORY_PAGE`, loaded with the page. */
  initial: Paginated<AuditEntry>;
};

/** Account timeline with an "all / sign-ins only" filter and page navigation. */
export function UserHistoryPanel({ userId, initial }: UserHistoryPanelProps) {
  const { query, history, isPending, load } = useAuditPages(FIRST_HISTORY_PAGE, initial, (next) =>
    loadUserHistoryAction(userId, next),
  );

  const changeFilter = (value: string) => {
    if (isHistoryFilter(value) && value !== query.filter) {
      load({ ...query, filter: value, page: 1 });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <Tabs value={query.filter} onValueChange={changeFilter}>
          <TabsList aria-label="Lọc nhật ký">
            {HISTORY_FILTERS.map((value) => (
              <TabsTrigger key={value} value={value} disabled={isPending}>
                {HISTORY_FILTER_LABEL[value]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <AuditDayRangeFilter
          value={{ from: query.from, to: query.to }}
          disabled={isPending}
          onChange={({ from, to }) => load({ ...query, from, to, page: 1 })}
        />
      </div>
      {query.filter === "auth" && (
        // The API logs failed sign-ins only when the email exists, so this list is not every attempt.
        <p className="text-[11px] text-muted-foreground">
          Chỉ ghi nhận các lần đăng nhập đúng email của tài khoản này.
        </p>
      )}
      <AuditHistory
        history={history}
        describe={describeUserAuditEntry}
        emptyMessage={query.from || query.to ? EMPTY_IN_RANGE : EMPTY_MESSAGE[query.filter]}
        isPending={isPending}
        onPageChange={(page) => load({ ...query, page })}
        onLimitChange={(limit) => load({ ...query, limit, page: 1 })}
      />
    </div>
  );
}
