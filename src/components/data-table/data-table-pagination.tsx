"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { cn, formatNumber } from "@/lib/utils";
import type { Pagination } from "./types";

const DEFAULT_PAGE_SIZES: readonly number[] = [10, 15, 50, 100];

/** Page numbers around the current one, with gaps as `null`: 1 … 4 5 6 … 12. */
export function pageWindow(current: number, total: number): (number | null)[] {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return sorted.flatMap((page, i) => {
    const previous = sorted[i - 1];
    return previous !== undefined && page - previous > 1 ? [null, page] : [page];
  });
}

type DataTablePaginationProps = {
  pagination: Pagination;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  pageSizes?: readonly number[];
  /** Blocks input while a page is loading, so responses cannot arrive out of order. */
  disabled?: boolean;
  className?: string;
};

/** Page summary, page-size picker and page buttons; the caller decides where the state lives. */
export function DataTablePagination({
  pagination,
  onPageChange: goTo,
  onLimitChange,
  pageSizes = DEFAULT_PAGE_SIZES,
  disabled = false,
  className,
}: DataTablePaginationProps) {
  const { page, limit, total, total_pages } = pagination;
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div
      aria-busy={disabled}
      className={cn(
        "flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:flex-row",
        disabled && "pointer-events-none opacity-60",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span>
          Hiển thị{" "}
          <span className="font-mono text-foreground">
            {from}–{to}
          </span>{" "}
          trên <span className="font-mono text-foreground">{formatNumber(total)}</span>
        </span>
        <Select
          aria-label="Số dòng mỗi trang"
          className="h-8 w-20"
          value={String(limit)}
          onValueChange={(value) => onLimitChange(Number(value))}
          options={pageSizes.map((size) => ({ value: String(size), label: String(size) }))}
        />
      </div>
      <nav className="flex items-center gap-1" aria-label="Phân trang">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={page <= 1}
          onClick={() => goTo(page - 1)}
          aria-label="Trang trước"
        >
          <ChevronLeft aria-hidden />
        </Button>
        {pageWindow(page, total_pages).map((p, i) =>
          p === null ? (
            <span key={`gap-${i}`} className="px-1">
              …
            </span>
          ) : (
            <Button
              key={p}
              type="button"
              variant={p === page ? "outline" : "ghost"}
              size="icon-sm"
              onClick={() => goTo(p)}
              aria-current={p === page ? "page" : undefined}
              className={cn("font-mono", p === page && "text-foreground")}
            >
              {p}
            </Button>
          ),
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={page >= total_pages}
          onClick={() => goTo(page + 1)}
          aria-label="Trang sau"
        >
          <ChevronRight aria-hidden />
        </Button>
      </nav>
    </div>
  );
}
