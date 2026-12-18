import type { RowData } from "@tanstack/react-table";

export type Pagination = { page: number; limit: number; total: number; total_pages: number };

export type FilterOption = { value: string; label: string };

/** A dropdown filter bound to one URL search param. */
export type TableFilter = { param: string; label: string; options: FilterOption[] };

/** Segmented status tabs bound to one URL search param ("Tất cả" clears it). */
export type StatusTabs = {
  param: string;
  tabs: { value: string; label: string; count?: number }[];
};

/** Column for CSV export: Vietnamese header + plain-text value. */
export type ExportColumn<T> = { header: string; value: (row: T) => string | number };

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- generic params must match the library's declaration
  interface ColumnMeta<TData extends RowData, TValue> {
    /** API sort field for `?sort=field:dir`; the header becomes a sort button. */
    sortKey?: string;
    /** Label in the column-visibility menu. */
    label?: string;
    /** Sticky first (name) or last (actions) column on narrow screens. */
    sticky?: "left" | "right";
    className?: string;
  }
}
