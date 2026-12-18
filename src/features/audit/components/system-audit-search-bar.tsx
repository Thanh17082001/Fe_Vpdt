"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuditExport } from "../hooks/use-audit-export";
import { AUDIT_SEARCH_MAX, type AuditFilter } from "../types/system";

const SEARCH_DELAY_MS = 400;

type SystemAuditSearchBarProps = {
  /** Filters on screen: the search box starts from them and the export sends them as they are. */
  filter: AuditFilter;
  /** Hidden without `Audit.Export` over some company (the API would answer 403 or headers only). */
  canExport: boolean;
  disabled: boolean;
  onSearch: (search: string | undefined) => void;
};

/** Search by record name, applied after typing pauses, plus the CSV export of the same rows. */
export function SystemAuditSearchBar({ filter, canExport, ...props }: SystemAuditSearchBarProps) {
  const [term, setTerm] = useState(filter.search ?? "");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { exportCsv, isExporting } = useAuditExport(filter);

  // "Xoá bộ lọc" empties the search from outside: follow it.
  useEffect(() => setTerm(filter.search ?? ""), [filter.search]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const type = (value: string) => {
    setTerm(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => props.onSearch(value.trim() || undefined), SEARCH_DELAY_MS);
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          aria-label="Tìm theo tên đối tượng"
          placeholder="Tìm theo tên, email hoặc mã…"
          title="Tên đối tượng: email tài khoản; tên hoặc mã vai trò, công ty, chi nhánh, phòng ban"
          value={term}
          maxLength={AUDIT_SEARCH_MAX}
          onChange={(event) => type(event.target.value)}
          className="pl-9"
        />
      </div>
      {canExport && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={exportCsv}
          disabled={props.disabled || isExporting}
          title="Xuất các dòng khớp bộ lọc hiện tại (tối đa 10.000 dòng)"
        >
          {isExporting ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <Download aria-hidden />
          )}
          {isExporting ? "Đang xuất…" : "Xuất CSV"}
        </Button>
      )}
    </div>
  );
}
